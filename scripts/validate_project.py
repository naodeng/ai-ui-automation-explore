#!/usr/bin/env python3
"""Planning and content static checks ONLY; no browser or external network."""
import json
import os
import sys
import hashlib
import re
import zipfile
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]


def lifecycle_file(root, reference):
    if not isinstance(reference, str) or not reference or Path(reference).is_absolute():
        raise ValueError("Missing local lifecycle reference")
    target = (root / reference).resolve()
    if not target.is_relative_to(root.resolve()) or not target.is_file():
        raise ValueError("Invalid local lifecycle reference")
    return target


def lifecycle_time(value):
    if not isinstance(value, str):
        raise ValueError("Invalid lifecycle timestamp")
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if not parsed.tzinfo:
        raise ValueError("Invalid lifecycle timestamp")
    return parsed


def is_business_oracle(response, case_ids):
    if (not isinstance(response, dict) or response.get("case_id") not in case_ids or
            not response.get("run_id") or not response.get("seed_id")):
        return False
    case = response["case_id"]
    if case == "E1":
        coupon = response.get("coupon")
        return (isinstance(coupon, dict) and bool(coupon.get("coupon_code")) and bool(coupon.get("status")) and
                all(isinstance(response.get(key), list) for key in ("quotes", "orders", "coupon_ledger")))
    if case == "M1":
        events = response.get("membership_events")
        return (isinstance(response.get("membership_authorization"), dict) and isinstance(events, dict) and
                bool(events.get("effective_tier")) and isinstance(response.get("entitlement_ledger"), dict))
    if case == "S1":
        buckets = response.get("stock_buckets")
        return (isinstance(response.get("campaign"), dict) and bool(response["campaign"].get("status")) and
                isinstance(buckets, dict) and type(buckets.get("available")) is int and
                isinstance(response.get("orders"), list) and isinstance(response.get("stock_movements"), list))
    return False


def validate_article_lifecycle(root, metadata, body, official_url=None):
    """Validate local evidence and sign-off for each article lifecycle state."""
    status = metadata.get("status")
    if status not in ("outline", "draft", "verified", "approved", "published"):
        return ["Invalid article state"]
    if status in ("outline", "draft"):
        return []
    body_hash = hashlib.sha256(body.encode("utf-8")).hexdigest()
    try:
        verification_path = lifecycle_file(root, metadata.get("verification_evidence"))
        verification = json.loads(verification_path.read_text(encoding="utf-8"))
        source = official_url or metadata.get("official_url") or metadata.get("source")
        if not isinstance(source, str) or urlparse(source).scheme != "https" or not urlparse(source).hostname:
            raise ValueError("Verification requires an HTTPS official source")
        if (verification.get("article_body_sha256") != body_hash or not verification.get("tool_version") or
                not verification.get("limitations") or not verification.get("environment") or
                not verification.get("case_ids") or not source or verification.get("official_url") != source):
            raise ValueError("Verification does not match article or lacks scope and version")
        checked_at = lifecycle_time(verification.get("official_checked_at"))
        verified_at = lifecycle_time(verification.get("verified_at"))
        review = verification.get("review") or {}
        if (review.get("decision") != "accepted" or not review.get("reviewer") or
                lifecycle_time(review.get("reviewed_at")) < verified_at or checked_at > verified_at):
            raise ValueError("Verification requires timely human review")
        commands, artifacts = verification.get("commands"), verification.get("artifacts")
        if (not isinstance(commands, list) or not commands or
                any(not isinstance(c.get("command"), str) or type(c.get("exit_code")) is not int for c in commands) or
                not any(c["exit_code"] == 0 for c in commands) or not isinstance(artifacts, list) or not artifacts):
            raise ValueError("Verification requires commands, exit codes and artifacts")
        proof = False
        for artifact in artifacts:
            path = lifecycle_file(root, artifact.get("path"))
            data = path.read_bytes()
            if hashlib.sha256(data).hexdigest() != artifact.get("sha256"):
                raise ValueError("Verification artifact hash mismatch")
            kind = artifact.get("kind")
            if kind == "screenshot":
                if not (data.startswith(b"\x89PNG\r\n\x1a\n") or data.startswith(b"\xff\xd8\xff")):
                    raise ValueError("Invalid screenshot evidence")
                proof = True
            elif kind == "browser_trace":
                if not zipfile.is_zipfile(path):
                    raise ValueError("Invalid browser trace evidence")
                with zipfile.ZipFile(path) as trace:
                    if not any(name.endswith(".trace") for name in trace.namelist()):
                        raise ValueError("Browser trace lacks trace events")
                proof = True
            elif kind == "oracle_response":
                payload = json.loads(data)
                response = payload.get("response", payload)
                if not is_business_oracle(response, verification["case_ids"]):
                    raise ValueError("Invalid Oracle evidence")
                proof = True
            elif kind != "log":
                raise ValueError("Invalid verification artifact type")
        if not proof:
            raise ValueError("Verification requires screenshot, Trace or Oracle evidence")
        if status in ("approved", "published"):
            approval_path = lifecycle_file(root, metadata.get("approval_ref"))
            approval = json.loads(approval_path.read_text(encoding="utf-8"))
            if (approval.get("decision") != "approved" or not approval.get("reviewer") or
                    approval.get("article_body_sha256") != body_hash or
                    approval.get("verification_sha256") != hashlib.sha256(verification_path.read_bytes()).hexdigest()):
                raise ValueError("Human approval does not match verification")
            if lifecycle_time(approval.get("approved_at")) < lifecycle_time(review.get("reviewed_at")):
                raise ValueError("Approval predates verification review")
        if status == "published":
            url = metadata.get("publication_url", "")
            if urlparse(url).scheme != "https" or not urlparse(url).hostname:
                raise ValueError("Publication requires an HTTPS URL")
            publication = json.loads(lifecycle_file(root, metadata.get("publication_evidence")).read_text(encoding="utf-8"))
            if (publication.get("url") != url or publication.get("article_body_sha256") != body_hash or
                    publication.get("approval_sha256") != hashlib.sha256(approval_path.read_bytes()).hexdigest()):
                raise ValueError("Publication record does not match approval")
            if lifecycle_time(publication.get("published_at")) < lifecycle_time(approval.get("approved_at")):
                raise ValueError("Publication predates approval")
    except (ValueError, OSError, TypeError, AttributeError) as error:
        return [str(error)]
    return []

def validate_long_article(root, path):
    """Apply the same lifecycle checks to long-form canonical drafts."""
    import yaml
    try:
        text = path.read_text(encoding="utf-8")
        frontmatter = re.match(r"\A---\n(.*?)\n---\n", text, re.DOTALL)
        if not frontmatter:
            return ["Missing article frontmatter"]
        metadata = yaml.safe_load(frontmatter.group(1))
        if not isinstance(metadata, dict):
            return ["Invalid article frontmatter"]
        if metadata.get("publication") == "published" and metadata.get("status") != "published":
            return ["Publication state contradicts article status"]
        return validate_article_lifecycle(root, metadata, text[frontmatter.end():])
    except (OSError, ValueError, yaml.YAMLError) as error:
        return [str(error)]


IGNORED_JSON_DIRECTORIES = {
    ".git",
    ".auth",
    ".browser-profile",
    ".local",
    ".playwright-cli",
    ".pytest_cache",
    ".superpowers",
    ".venv",
    "archive",
    "coverage",
    "dist",
    "midscene_run",
    "node_modules",
    "playwright-report",
    "test-results",
}


def iter_project_json_files(root: Path):
    """Yield project JSON files while pruning dependency and generated directories."""
    for directory, child_directories, filenames in os.walk(root):
        child_directories[:] = sorted(
            name for name in child_directories if name not in IGNORED_JSON_DIRECTORIES
        )
        for filename in sorted(filenames):
            if filename.endswith(".json"):
                yield Path(directory) / filename


def main():
    errors=[]
    needed=[
        'README.md','README.zh-CN.md','AGENTS.md','00_START_HERE.md',
        'docs/project/ROADMAP.zh-CN.md','docs/quality/QUALITY_GATES.zh-CN.md',
        'contracts/cases/E1.yaml','contracts/cases/M1.yaml','contracts/cases/S1.yaml',
        'data/tool-catalog.json','content/blog/drafts/README.md',
        'content/blog/editorial/02-全工具目录.md','prompts/00-repo-bootstrap.zh-CN.md',
    ]
    for rel in needed:
        if not (ROOT/rel).is_file(): errors.append('Missing '+rel)
    items=json.loads((ROOT/'data/tool-catalog.json').read_text(encoding='utf-8'))
    if len(items)!=24:errors.append(f'Expected 24 tools, got {len(items)}')
    if len(set(x['slug'] for x in items))!=24:errors.append('Duplicate slugs')
    for x in items:
        slug=x['slug']
        article=ROOT/Path(x['article'])
        prompt=ROOT/Path(x['prompt'])
        tool=ROOT/'tools'/slug/'README.md'
        for path in [article,prompt,tool]:
            if not path.is_file():errors.append('Missing '+str(path.relative_to(ROOT)))
        if article.is_file():
            s=article.read_text(encoding='utf-8')
            status=x.get('status')
            frontmatter = re.match(r"\A---\n(.*?)\n---\n", s, re.DOTALL)
            if not frontmatter or not re.search(rf'^status:\s*["\']?{re.escape(str(status))}["\']?\s*$', frontmatter.group(1), re.MULTILINE):
                errors.append('Article/catalog state mismatch '+slug)
            elif status in ('verified', 'approved', 'published'):
                try:
                    import yaml
                    metadata = yaml.safe_load(frontmatter.group(1))
                    for issue in validate_article_lifecycle(ROOT, metadata, s[frontmatter.end():], x['official_url']):
                        errors.append('Article lifecycle '+slug+': '+issue)
                except ImportError:
                    errors.append('PyYAML is required to verify article lifecycle '+slug)
            elif status not in ('outline', 'draft'):
                errors.append('Invalid article state '+slug)
            if x['official_url'] not in s:errors.append('Official URL missing '+slug)
    for case in ('E1','M1','S1'):
        if len(list((ROOT/'content/blog/cases').glob(case+'-*.md')))!=1:errors.append('Case note not unique '+case)
    for path in iter_project_json_files(ROOT):
        try:json.loads(path.read_text(encoding='utf-8'))
        except Exception as e:errors.append(f'Invalid JSON {path}: {e}')
    for sub,expected in [('tools',24),('series',1),('practices',3)]:
        n=len(list((ROOT/'content/blog/drafts'/sub).glob('*.md')))
        if n!=expected:errors.append(f'Expected {expected} draft documents in {sub}, found {n}')
        if sub != "tools":
            for article in (ROOT/'content/blog/drafts'/sub).glob('*.md'):
                for issue in validate_long_article(ROOT, article):
                    errors.append(f'Article lifecycle {article.relative_to(ROOT)}: {issue}')
    try:
        import yaml
    except ImportError:
        print('OPTIONAL PyYAML not installed: skipping YAML checks')
    else:
        for key in ('E1','M1','S1'):
            try:
                d=yaml.safe_load((ROOT/'contracts/cases'/f'{key}.yaml').read_text(encoding='utf-8'))
                if d.get('case_id')!=key:errors.append('Invalid case ID '+key)
            except Exception as e:errors.append('Invalid YAML '+key+str(e))
    try:
        import jsonschema
    except ImportError:
        print('OPTIONAL jsonschema not installed: skipping schema example checks')
    else:
        examples={'exploration-charter':['E1-charter','E1-blind-readonly-charter','M1-charter','S1-charter'],
            'finding':['sample-finding'],'run-manifest':['sample-run-manifest'],'evidence':['sample-evidence']}
        for schema,exs in examples.items():
            o=json.loads((ROOT/'contracts'/f'{schema}.schema.json').read_text(encoding='utf-8'))
            v=jsonschema.Draft202012Validator(o,format_checker=jsonschema.FormatChecker())
            for ex in exs:
                value=json.loads((ROOT/'contracts/examples'/f'{ex}.json').read_text(encoding='utf-8'))
                for e in v.iter_errors(value):errors.append(f'{ex}: {e.message}')
    print(f'Tool drafts: {len(items)}; previous packages: 2; long drafts: 4')
    if errors:
        for e in errors:print('ERROR',e,file=sys.stderr)
        return 1
    print(
        'PASS: static package integrity. This validator does not execute demos or browser tests; '
        'see docs/quality/CASE_TRACEABILITY.zh-CN.md and P3 reviews for runtime scope.'
    )
    return 0


if __name__ == '__main__':
    sys.exit(main())
