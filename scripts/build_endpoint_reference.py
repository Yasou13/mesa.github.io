#!/usr/bin/env python3
"""Generate the static HTTP endpoint reference from the pinned Core OpenAPI file.

Input:  content/docs/openapi-0.11.0.json (Core v0.11.0, docs/reference/openapi.json at 947ad53)
Output: content/docs/guides/{en,tr}/endpoints.md

Examples are built from the schema (types, defaults, enums and declared examples).
They show the request shape; they are not captured server responses.
"""

from __future__ import annotations

from hashlib import sha256
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = json.loads((ROOT / "content/docs/openapi-0.11.0.json").read_text(encoding="utf-8"))
SCHEMAS = SPEC["components"]["schemas"]

# Placeholder values that match the IDs used throughout the quickstart.
PASSAGE = "The archive opens at nine on weekdays."
SPAN = {"start": 0, "end": len(PASSAGE)}
NAMED = {
    "tenant_id": "docs-tenant", "workspace_id": "docs-workspace", "dataset_id": "docs-dataset",
    "agent_id": "docs-agent", "session_id": "<session_id>", "document_id": "archive-hours",
    "revision_id": "revision-1", "chunk_id": "chunk-1", "title": "Archive opening hours",
    "source_ref": "demo://archive-hours", "content": PASSAGE, "content_sha256": sha256(PASSAGE.encode()).hexdigest(),
    "query": "When does the archive open?", "question": "When does the archive open?",
    "mutation_id": "<mutation_id>", "operation_id": "<operation_id>",
}

# These fields are optional individually in OpenAPI. Together they show how to
# make a scoped request and specify a user message.
REQUEST_EXAMPLES = {
    "/v4/documents": {"tenant_id": NAMED["tenant_id"], "workspace_id": NAMED["workspace_id"]},
    "/v4/memory/search": {
        "tenant_id": NAMED["tenant_id"], "workspace_id": NAMED["workspace_id"],
        "dataset_ids": [NAMED["dataset_id"]],
    },
    "/v4/ask": {
        "tenant_id": NAMED["tenant_id"], "workspace_id": NAMED["workspace_id"],
        "dataset_ids": [NAMED["dataset_id"]],
    },
    "/v1/chat/completions": {
        "model": "mesa",
        "messages": [{"role": "user", "content": NAMED["question"]}],
    },
}

# Include source offsets even where the response schema allows them to be omitted.
RESPONSE_FIELDS = {
    "V4AskCitation": ("document_id", "revision_id", "revision_number", "chunk_id", "span"),
    "V4SearchResultItem": ("document_id", "revision_id", "revision_number", "chunk_id", "span"),
}
RESPONSE_VALUES = {
    "V4CitationSpan": SPAN,
    "V4DocumentTextResponse": {**SPAN, "total_length": len(PASSAGE), "text": PASSAGE, "status": "ACTIVE"},
    "V4AskResponse": {"answer": PASSAGE, "not_found": False},
    "V4DocumentStatusResponse": {"status": "ACTIVE", "created_at": "2026-11-29T00:00:00Z"},
    "V4DocumentRevisionStatus": {"status": "ACTIVE", "created_at": "2026-11-29T00:00:00Z",
                                 "stage": "active", "total_chunks": 1, "chunks_by_state": {"COMMITTED": 1}},
}

GROUPS = [
    ("v4-full-cognitive", ("V4 · memory, catalog and sessions", "V4 · hafıza, katalog ve oturumlar")),
    ("openai-compatible", ("OpenAI-compatible chat", "OpenAI uyumlu sohbet")),
    ("-", ("Health and metrics", "Sağlık ve metrikler")),
    ("mcp-control", ("MCP control plane", "MCP kontrol düzlemi")),
]

LABELS = {
    "en": {
        "title_note": "Generated from the OpenAPI document published with Core v0.11.0 (commit 947ad53). Example bodies are built from the schema to show the shape of a request; they are not recorded server responses.",
        "download": "Download the OpenAPI JSON",
        "auth": "Every endpoint except `/health/init` accepts an `X-API-Key` header. Chat also accepts a Bearer token. What a V4 call may touch is limited by the roles granted to that key; see [Security & Scope](docs/core/security/).",
        "params": "Parameters", "body": "Request body", "fields": "Fields", "responses": "Responses",
        "example": "Example", "name": "Name", "in": "In", "type": "Type", "required": "Required", "yes": "yes", "no": "no",
        "field": "Field", "description": "Description", "auth_required": "Requires `X-API-Key`.", "public": "No API key required.",
        "chat_auth": "Requires a Bearer token or `X-API-Key`.",
        "contents": "Endpoints in this group",
    },
    "tr": {
        "title_note": "Core v0.11.0 (commit 947ad53) ile yayımlanan OpenAPI belgesinden üretildi. Örnek gövdeler isteğin biçimini göstermek için şemadan oluşturulur; kaydedilmiş sunucu yanıtları değildir. Alan açıklamaları kaynakta İngilizcedir.",
        "download": "OpenAPI JSON dosyasını indirin",
        "auth": "`/health/init` dışındaki her uç nokta `X-API-Key` başlığını kabul eder. Sohbet uç noktası Bearer belirtecini de kabul eder. V4 çağrısının erişebileceği veri, o anahtara verilen rollerle sınırlıdır; bkz. [Güvenlik ve kapsam](docs/core/security/).",
        "params": "Parametreler", "body": "İstek gövdesi", "fields": "Alanlar", "responses": "Yanıtlar",
        "example": "Örnek", "name": "Ad", "in": "Yer", "type": "Tür", "required": "Zorunlu", "yes": "evet", "no": "hayır",
        "field": "Alan", "description": "Açıklama", "auth_required": "`X-API-Key` gerekir.", "public": "API anahtarı gerekmez.",
        "chat_auth": "Bearer belirteci veya `X-API-Key` gerekir.",
        "contents": "Bu gruptaki uç noktalar",
    },
}


TR_TEXT = {
    "Upload Document": "Belge yükle",
    "Get Document Status": "Belgenin durumunu getir",
    "Get Document Text": "Belge metnini getir",
    "Get Document Original": "Özgün belge dosyasını getir",
    "Summarize Document": "Belgeyi özetle",
    "Ask Memory": "Hafızaya soru sor",
    "Chat Completions": "Sohbet yanıtları",
    "Create Workspace": "Çalışma alanı oluştur",
    "List Workspaces": "Çalışma alanlarını listele",
    "Create Dataset": "Veri kümesi oluştur",
    "List Datasets": "Veri kümelerini listele",
    "Create Document": "Belge oluştur",
    "List Documents": "Belgeleri listele",
    "Create Revision": "Revizyon oluştur",
    "List Revisions": "Revizyonları listele",
    "Create Source Chunk": "Kaynak parçası oluştur",
    "Purge Document": "Belgeyi kalıcı olarak sil",
    "Start Session": "Oturum başlat",
    "Get Capability": "Yetenekleri getir",
    "Create Rebuild Operation": "Yeniden oluşturma işlemi başlat",
    "Get Rebuild Operation": "Yeniden oluşturma işlemini getir",
    "Cancel Rebuild Operation": "Yeniden oluşturma işlemini iptal et",
    "Retry Rebuild Operation": "Yeniden oluşturma işlemini yeniden dene",
    "Rebuild Index": "Dizini yeniden oluştur",
    "Insert Memory": "Hafızaya kayıt ekle",
    "Ingest Document": "Belge yükle",
    "Search Memory": "Hafızada ara",
    "Mutation Status": "Değişiklik durumu",
    "Rollback Mutation": "Değişikliği geri al",
    "Replay Mutation": "Değişikliği yeniden oynat",
    "Get Context": "Bağlamı getir",
    "End Session": "Oturumu bitir",
    "List Clients": "İstemcileri listele",
    "Create Client": "İstemci oluştur",
    "Get Client": "İstemciyi getir",
    "List Connections": "Bağlantıları listele",
    "Get Settings": "Ayarları getir",
    "Update Setting": "Ayarı güncelle",
    "Create Policy": "Politika oluştur",
    "List Policies": "Politikaları listele",
    "Toggle Client Enabled": "İstemciyi aç veya kapat",
    "List Bindings": "Bağlamaları listele",
    "List Managed Clients": "Yönetilen istemcileri listele",
    "Revoke Managed Credential": "Yönetilen kimlik bilgisini iptal et",
    "List Activity": "Etkinlikleri listele",
    "Get Activity Call": "Etkinlik çağrısını getir",
    "List Approvals": "Onayları listele",
    "List Pending Approvals Endpoint": "Bekleyen onayları listele",
    "Decide Approval Endpoint": "Onay kararı ver",
    "Get Overview": "Genel görünümü getir",
    "Health Init": "İlk kurulum sağlık durumu",
    "Health": "Sağlık durumu",
    "Metrics": "Metrikler",
    "Successful Response": "Başarılı yanıt",
    "Validation Error": "Doğrulama hatası",
    "Accepted for older clients. Core 0.9.5 has no graph search, so the value has no effect.": "Eski istemciler için kabul edilir. Core 0.9.5'te çizge araması yoktur; değerin etkisi olmaz."
}

# Spec descriptions that no longer match 0.9.5 behaviour. The router still
# declares graph_mode, but nothing reads it after the graph store was removed.
FIELD_NOTES = {
    "graph_mode": "Accepted for older clients. Core 0.9.5 has no graph search, so the value has no effect.",
}


def localized(text: str, lang: str) -> str:
    return TR_TEXT.get(text, text) if lang == "tr" else text


def resolve(schema: dict) -> dict:
    while "$ref" in schema:
        schema = SCHEMAS[schema["$ref"].rsplit("/", 1)[-1]]
    return schema


def non_null(schema: dict) -> dict:
    options = [s for s in schema.get("anyOf", []) if s.get("type") != "null"]
    return resolve(options[0]) if options else resolve(schema)


def type_name(schema: dict) -> str:
    if "$ref" in schema:
        return schema["$ref"].rsplit("/", 1)[-1]
    if "anyOf" in schema:
        parts = [type_name(s) for s in schema["anyOf"]]
        return " | ".join(dict.fromkeys(parts))
    kind = schema.get("type", "object")
    if kind == "array":
        return f"array<{type_name(schema.get('items', {}))}>"
    if "enum" in schema:
        return " · ".join(map(str, schema["enum"]))
    return kind


def example(schema: dict, name: str = "", *, response: bool = False):
    if schema.get("examples"):
        return schema["examples"][0]
    schema = non_null(schema)
    if schema.get("examples"):
        return schema["examples"][0]
    if "const" in schema:
        return schema["const"]
    if "enum" in schema:
        return schema["enum"][0]
    if name in NAMED:
        return NAMED[name]
    if schema.get("default") is not None:
        default = schema["default"]
        if not isinstance(default, str) or len(default) >= schema.get("minLength", 0):
            return default
    kind = schema.get("type")
    if kind == "object" or "properties" in schema:
        props = schema.get("properties", {})
        title = schema.get("title", "")
        values = RESPONSE_VALUES.get(title, {}) if response else {}
        fields = set(schema.get("required", []))
        if response:
            fields.update(RESPONSE_FIELDS.get(title, ()))
            fields.update(values)
        return {
            key: values[key] if key in values else example(field, key, response=response)
            for key, field in props.items() if key in fields
        }
    if kind == "array":
        count = max(1, schema.get("minItems", 0))
        return [example(schema.get("items", {}), name, response=response) for _ in range(count)]
    if kind == "integer":
        return int(schema.get("minimum", 1))
    if kind == "number":
        return schema.get("minimum", 0.5)
    if kind == "boolean":
        return True
    if kind == "null":
        return None
    if schema.get("format") == "date-time":
        return "2026-11-29T00:00:00Z"
    return "string"


def table(headers: list[str], rows: list[list[str]]) -> str:
    clean = lambda v: str(v).replace("|", "\\|").replace("\n", " ")
    out = ["| " + " | ".join(headers) + " |", "| " + " | ".join("---" for _ in headers) + " |"]
    out += ["| " + " | ".join(clean(v) for v in row) + " |" for row in rows]
    return "\n".join(out)


def short(text: str, limit: int = 140) -> str:
    text = " ".join((text or "").split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def render(lang: str) -> str:
    L = LABELS[lang]
    ops: dict[str, list] = {key: [] for key, _ in GROUPS}
    for path, item in SPEC["paths"].items():
        for method, op in item.items():
            if method not in {"get", "post", "put", "delete", "patch"}:
                continue
            ops[(op.get("tags") or ["-"])[0]].append((path, method.upper(), op))
    lines = [f"## {'Overview' if lang == 'en' else 'Genel bakış'}", "", L["title_note"], "", L["auth"], "",
             f"[{L['download']}](https://github.com/Yasou13/MESA/blob/947ad5349df9225ec2ca21cd41157ce04270ce86/docs/reference/openapi.json)", ""]
    for key, names in GROUPS:
        group = ops.get(key) or []
        if not group:
            continue
        lines += [f"## {names[0 if lang == 'en' else 1]}", ""]
        for path, method, op in group:
            lines += [f"### {method} {path}", "", f"**{localized(op.get('summary', ''), lang)}** · " + (L["chat_auth"] if key == "openai-compatible" else L["auth_required"] if op.get("security") else L["public"]), ""]
            params = op.get("parameters", [])
            if params:
                lines += [f"**{L['params']}**", "", table([L["name"], L["in"], L["type"], L["required"]], [[f"`{p['name']}`", p["in"], type_name(p.get("schema", {})), L["yes"] if p.get("required") else L["no"]] for p in params]), ""]
            bodies = op.get("requestBody", {}).get("content", {})
            media_type = "multipart/form-data" if "multipart/form-data" in bodies else "application/json"
            body = bodies.get(media_type, {}).get("schema")
            if body:
                resolved = resolve(body)
                lines += [f"**{L['body']}** · `{media_type}` · `{type_name(body)}`", ""]
                if media_type == "application/json":
                    request = example(body)
                    if path in REQUEST_EXAMPLES:
                        request.update(REQUEST_EXAMPLES[path])
                    lines += ["```json", json.dumps(request, ensure_ascii=False, indent=2), "```", ""]
                props = resolved.get("properties", {})
                if props:
                    required = set(resolved.get("required", []))
                    lines += [table([L["field"], L["type"], L["required"], L["description"]], [[f"`{k}`", type_name(v), L["yes"] if k in required else L["no"], short(localized(FIELD_NOTES.get(k, v.get("description", "")), lang))] for k, v in props.items()]), ""]
            responses = op.get("responses", {})
            lines += [f"**{L['responses']}**", ""]
            for code, response in responses.items():
                schema = response.get("content", {}).get("application/json", {}).get("schema")
                lines.append(f"- `{code}` {localized(response.get('description', ''), lang)}" + (f" · `{type_name(schema)}`" if schema and "$ref" in schema else ""))
            lines.append("")
            ok = next((r for c, r in responses.items() if c.startswith("2")), None)
            schema = ok and ok.get("content", {}).get("application/json", {}).get("schema")
            if schema and "$ref" in schema:
                lines += [f"*{L['example']}*", "", "```json", json.dumps(example(schema, response=True), ensure_ascii=False, indent=2), "```", ""]
    return "\n".join(lines).rstrip() + "\n"


def main() -> int:
    for lang in ("en", "tr"):
        target = ROOT / "content/docs/guides" / lang / "endpoints.md"
        target.write_text(render(lang), encoding="utf-8")
        print(f"wrote {target.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
