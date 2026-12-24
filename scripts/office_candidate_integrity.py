"""Validate the complete static office candidate before peer distribution."""
import base64
import hashlib
import json
import re
from pathlib import Path

FILES = frozenset(('app.js', 'build-receipt.json', 'bundle.js', 'client-runtime.json',
                   'draft-policy.kotoba', 'draft-policy.wasm', 'index.html',
                   'kotoba-client-runtime.js', 'program.kotoba', 'program.wasm',
                   'style.css', 'worker.js', '.well-known/did.json'))
IDB_FILES = frozenset(('transactional-storage.js', 'managed-storage.js'))
RESTRICTED_FILES = frozenset(('build-receipt.json', 'client-runtime.json', 'host.css', 'host.js',
                            'host-data.js', 'index.html', 'kotoba-client-runtime.js',
                            'draft-policy.kotoba', 'draft-policy.wasm', 'program.kotoba',
                            'program.wasm', '.well-known/did.json'))

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def candidate_files(build):
    build = Path(build)
    paths = list(build.rglob('*'))
    if (any(p.is_symlink() or not (p.is_file() or p.is_dir()) for p in paths)
            or {p.relative_to(build).as_posix() for p in paths if p.is_dir()} != {'.well-known'}
            or frozenset(p.relative_to(build).as_posix() for p in paths if p.is_file()) not in (FILES, FILES | IDB_FILES, RESTRICTED_FILES)):
        raise ValueError('unexpected candidate files')
    return sorted((p for p in paths if p.is_file()), key=lambda p: p.relative_to(build).as_posix())

def validate(build, name):
    build = Path(build)
    candidate_files(build)
    expected = {'bunsho', 'hyokeisan', 'zuhyo'}
    if name not in expected:
        raise ValueError('unexpected app')
    did = json.loads((build / '.well-known/did.json').read_text())
    if did.get('id') != 'did:web:' + name + '.itonami.app' or did.get('@context') != ['https://www.w3.org/ns/did/v1']:
        raise ValueError('unexpected DID document')
    receipt = json.loads((build / 'build-receipt.json').read_text())
    descriptor = json.loads((build / 'client-runtime.json').read_text())
    adapter = descriptor.get('local-state', {}).get('adapter')
    actual = frozenset(p.relative_to(build).as_posix() for p in candidate_files(build))
    if adapter == 'indexeddb':
        if actual != FILES | IDB_FILES:
            raise ValueError('unexpected indexeddb candidate')
        for filename, key in (('transactional-storage.js', 'transactionalStorageSha256'),
                              ('managed-storage.js', 'managedStorageSha256')):
            if sha((build / filename).read_bytes()) != receipt[key]:
                raise ValueError('candidate digest mismatch: ' + filename)
    elif adapter == 'memory':
        if actual != RESTRICTED_FILES:
            raise ValueError('unexpected restricted-wasm-v1 candidate')
        if receipt.get('profile') != 'restricted-wasm-v1':
            raise ValueError('restricted candidate receipt profile mismatch')
        guest = receipt.get('guest') or {}
        if not re.fullmatch(r'[0-9a-f]{40}', str(guest.get('revision', ''))):
            raise ValueError('invalid guest revision')
        if not re.fullmatch(r'[0-9a-f]{64}', str(guest.get('sha256', ''))):
            raise ValueError('invalid guest digest')
        if not isinstance(guest.get('max-bytes'), int) or guest['max-bytes'] > 8388608 or guest['max-bytes'] <= 0:
            raise ValueError('guest exceeds mount budget')
        for filename, key in (('index.html', 'hostSha256'), ('host.js', 'hostJsSha256'),
                              ('host-data.js', 'hostDataSha256')):
            if sha((build / filename).read_bytes()) != receipt.get(key):
                raise ValueError('candidate digest mismatch: ' + filename)
        # The guest text is inside host-data.js; its digest must match the receipt pin.
        host_data = (build / 'host-data.js').read_text()
        m = re.search(r'"guest":\s*"((?:[^"\\]|\\.)*)"', host_data)
        if not m:
            raise ValueError('guest text missing from host-data.js')
        guest_text = json.loads('"' + m.group(1) + '"')
        if sha(guest_text.encode('utf-8')) != guest['sha256']:
            raise ValueError('candidate digest mismatch: guest')
        if len(guest_text.encode('utf-8')) != guest['max-bytes']:
            raise ValueError('candidate digest mismatch: guest size')
    elif adapter != 'localstorage' or actual != FILES:
        raise ValueError('unexpected local state adapter')
    digest_keys = [('program.kotoba', 'sourceSha256'), ('program.wasm', 'wasmSha256'),
                   ('draft-policy.kotoba', 'draftPolicySourceSha256'),
                   ('draft-policy.wasm', 'draftPolicyWasmSha256'),
                   ('kotoba-client-runtime.js', 'brokerSha256'), ('worker.js', 'workerSha256'),
                   ('.well-known/did.json', 'didSha256')]
    for filename, key in digest_keys:
        if not (build / filename).exists():
            if adapter == 'memory' and filename == 'worker.js':
                continue
            raise ValueError('candidate digest mismatch: ' + filename)
        if sha((build / filename).read_bytes()) != receipt[key]:
            raise ValueError('candidate digest mismatch: ' + filename)
    if not re.fullmatch(r'[0-9a-f]{40}', receipt['draftPolicyRevision']):
        raise ValueError('invalid policy revision')
    if adapter == 'memory':
        return receipt
    bundle = (build / 'bundle.js').read_text()
    for exported, filename, digest in (('wasmBase64', 'program.wasm', 'wasmSha256'),
                                       ('draftPolicyBase64', 'draft-policy.wasm', 'draftPolicyWasmSha256')):
        values = re.findall(r'^export const ' + exported + r' = ("[A-Za-z0-9+/=]*");$', bundle, re.M)
        if len(values) != 1 or base64.b64decode(json.loads(values[0]), validate=True) != (build / filename).read_bytes():
            raise ValueError('bundle bytes mismatch: ' + exported)
        digests = re.findall(r'^export const ' + ('wasmSha256' if exported == 'wasmBase64' else 'draftPolicySha256') + r' = "([0-9a-f]{64})";$', bundle, re.M)
        if len(digests) != 1 or digests[0] != receipt[digest]:
            raise ValueError('bundle digest mismatch: ' + exported)
    return receipt
