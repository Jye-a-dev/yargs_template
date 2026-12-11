# yargscli

Template CLI chuẩn production xây dựng bằng **Yargs** (`^18.2.1`), **TypeScript** (`^6.0.3`), **Zod** (`^4.6.7`), **tsup** (`^9.0.0`) và **Vitest** (`^5.1.2`).

## Tech Stack & Phiên bản

| Thành phần                                  | Phiên bản                        | Vai trò                                                                    |
| ------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------- |
| `yargs` / `@types/yargs`                    | `^18.2.1` / `^17.0.35`           | Parser CLI bất đồng bộ (`parseAsync`), `CommandModule`, strict validation  |
| `zod`                                       | `^4.6.7`                         | Validate biến môi trường & input arguments fail-fast                       |
| `dotenv`                                    | `^18.0.10`                       | Nạp biến môi trường từ `.env` (chế độ `quiet: true`)                       |
| `picocolors`                                | `^1.1.1`                         | Tô màu terminal nhẹ, hỗ trợ `NO_COLOR=1`                                   |
| `typescript` / `@types/node`                | `^6.0.3` / `^26.6.12`            | Type-checking nghiêm ngặt (`strict`, `noUncheckedIndexedAccess`)           |
| `tsup` / `tsx`                              | `^9.0.0` / `^4.23.15`            | Bundle ESM + `.d.ts` (target `node22`) & chạy dev trực tiếp                |
| `vitest`                                    | `^5.1.2`                         | Kiểm thử tích hợp CLI trên binary `dist/main.js`                           |
| `eslint` / `typescript-eslint`              | `^10.16.0` / `^8.75.0`           | Lint code với ESLint flat config (`@eslint/js` `^10.0.1`)                  |
| `prettier` / `eslint-config-prettier`       | `^3.10.2` / `^10.2.0`            | Định dạng code nhất quán                                                   |
| `husky` / `lint-staged` / `@commitlint/cli` | `^9.1.7` / `^17.7.0` / `^21.3.0` | Git hooks & chuẩn hóa commit (`@commitlint/config-conventional` `^21.3.0`) |

## Quick Start

```bash
npm install
npm run build
npm link
yargscli --help
```

Hoặc chạy trực tiếp không cần `npm link`:

```bash
node dist/main.js --help
```

## Lệnh & Cờ toàn cục (Commands & Flags)

### Global Flags

| Flag         | Alias | Mô tả                                  | Mặc định |
| ------------ | ----- | -------------------------------------- | -------- |
| `--json`     | —     | Xuất kết quả JSON chuẩn ra `stdout`    | `false`  |
| `--yes`      | `-y`  | Bỏ qua xác nhận tương tác              | `false`  |
| `--no-input` | —     | Báo lỗi nếu cần nhập liệu tương tác    | `false`  |
| `--verbose`  | `-V`  | Bật log chẩn đoán chi tiết ra `stderr` | `false`  |
| `--quiet`    | `-q`  | Tắt các thông báo không phải lỗi       | `false`  |
| `--config`   | `-c`  | Đường dẫn tới file cấu hình JSON       | —        |
| `--help`     | `-h`  | Hiển thị hướng dẫn sử dụng             | —        |
| `--version`  | `-v`  | Hiển thị phiên bản từ `package.json`   | —        |

### Commands

| Lệnh                 | Tham số / Tùy chọn                               | Mô tả                                        |
| -------------------- | ------------------------------------------------ | -------------------------------------------- |
| `example [name]`     | `-g, --greeting` (mặc định `Hello`), `--dry-run` | Lệnh mẫu kiểm tra cấu hình và định dạng xuất |
| `completion <shell>` | `shell`: `bash`, `zsh`, `fish`, `powershell`     | Sinh script auto-completion cho shell        |

### Ví dụ sử dụng

```bash
# Chạy lệnh mẫu với JSON output và pipe qua jq
yargscli example Codex --json | jq .

# Chạy với chế độ không màu (tuân thủ chuẩn NO_COLOR)
NO_COLOR=1 yargscli example Clean

# Sinh script completion cho bash
yargscli completion bash
```

## Biến môi trường & Thứ tự ưu tiên cấu hình

File `.env.example`:

```dotenv
APP_ENV=development
LOG_LEVEL=info
API_BASE_URL=http://localhost:3000/api
```

Thứ tự ưu tiên từ cao xuống thấp:

| Mức ưu tiên   | Nguồn cấu hình    | Ghi chú                                                         |
| ------------- | ----------------- | --------------------------------------------------------------- |
| 1 (Cao nhất)  | CLI Flags         | Ví dụ `--verbose`, `--quiet`, `--config`                        |
| 2             | OS Env / `.env`   | Biến môi trường hệ điều hành hoặc file `.env`                   |
| 3             | Local config file | `.yargsclirc.json`, `config.json`, hoặc đường dẫn từ `--config` |
| 4 (Thấp nhất) | Defaults          | Giá trị mặc định khai báo trong `EnvSchema` (Zod)               |

## Cấu trúc thư mục

```text
yargs_template/
├── .github/
│   └── pull_request_template.md
├── .husky/
│   ├── commit-msg
│   └── pre-commit
├── .vscode/
│   ├── extensions.json
│   └── settings.json
├── src/
│   ├── commands/
│   │   ├── completion/
│   │   │   ├── command.ts
│   │   │   ├── schemas.ts
│   │   │   └── services.ts
│   │   └── example/
│   │       ├── command.ts
│   │       ├── schemas.ts
│   │       └── services.ts
│   ├── config/
│   │   └── env.ts
│   ├── lib/
│   │   ├── config-loader.ts
│   │   ├── errors.ts
│   │   ├── fs.ts
│   │   ├── printer.ts
│   │   └── prompt.ts
│   ├── types/
│   │   └── cli.ts
│   └── main.ts
├── tests/
│   └── cli.test.ts
├── .env.example
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc
├── AGENTS.md
├── CLAUDE.md
├── commitlint.config.js
├── eslint.config.js
├── package.json
├── README.md
├── tsconfig.json
└── tsup.config.ts
```

## Scripts

| Script       | Lệnh                 | Mô tả                                             |
| ------------ | -------------------- | ------------------------------------------------- |
| `dev`        | `tsx src/main.ts`    | Chạy CLI trực tiếp bằng TypeScript khi phát triển |
| `build`      | `tsup`               | Build bundle ESM và type declarations vào `dist/` |
| `start`      | `node dist/main.js`  | Chạy bản build production                         |
| `type-check` | `tsc --noEmit`       | Kiểm tra kiểu dữ liệu TypeScript                  |
| `lint`       | `eslint .`           | Kiểm tra chất lượng code bằng ESLint              |
| `format`     | `prettier --write .` | Định dạng toàn bộ mã nguồn                        |
| `test`       | `vitest run`         | Chạy bộ kiểm thử Vitest                           |
| `prepare`    | `husky`              | Cài đặt Git hooks                                 |

## Conventional Commits

Dự án áp dụng chuẩn **Conventional Commits** qua `commitlint` và `husky`:

- `feat: ...` — Tính năng mới
- `fix: ...` — Sửa lỗi
- `docs: ...` — Cập nhật tài liệu
- `refactor: ...` — Tái cấu trúc code
- `test: ...` — Thêm hoặc sửa test
- `chore: ...` — Cập nhật cấu hình, công cụ build
