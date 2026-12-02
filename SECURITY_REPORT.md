# Báo cáo bảo mật Booking

Bản vá mã nguồn: `692148d6e84fc302ecfdae19b95d9b6f0d8c2eb5`. Cơ sở: `Master` tại `2e52a7c`. [PR #1](https://github.com/shaikowannasleep/Booking/pull/1) · [GitHub Actions của bản vá](https://github.com/shaikowannasleep/Booking/actions/runs/46795513742).

## So sánh audit npm

| Module và phạm vi | Critical | High | Moderate | Low | Tổng |
|---|---:|---:|---:|---:|---:|
| Client trước, toàn bộ và omit=dev | 16 | 54 | 112 | 9 | 191 |
| Client sau, toàn bộ và omit=dev | 0 | 0 | 0 | 0 | 0 |
| Server trước, toàn bộ và omit=dev | 2 | 7 | 2 | 4 | 15 |
| Server sau, toàn bộ và omit=dev | 0 | 0 | 0 | 0 | 0 |

Baseline lấy từ lockfile cũ. Các số trên đếm package có cảnh báo, gồm cả dependency kéo theo. Dependabot trên GitHub chưa xác minh được vì API alert yêu cầu credential có quyền đọc; npm audit local độc lập với quá trình quét đó. Không dismiss alert.

| Dependency | Trước | Sau |
|---|---|---|
| react-scripts / Webpack | 4.0.1 / 4.44.2 | Loại khỏi cây; Vite 8.4.0 |
| selfsigned / node-forge | 1.10.14 / 0.10.0 | Loại khỏi cây |
| Bootstrap | 5.0.0-beta1 qua CDN | 5.3.9 từ npm |
| Mongoose / MongoDB driver | 8.0.0 / 6.2.0 | 8.24.12 / 6.20.0 |
| Express / proxy-addr | 4.18.2 / 2.0.7 | 4.22.3 / 2.0.8 |
| Morgan / Nodemon | 1.10.0 / 3.0.1 | 1.12.1 / 3.0.1 chuyển sang dev |

[GHSA-8332-j7wj-wjw4](https://github.com/advisories/GHSA-8332-j7wj-wjw4) (CVE-2026-125117) ảnh hưởng Mongoose 8 trước 8.24.7. [GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) (CVE-2026-90711) được vá từ proxy-addr 2.0.8; override giữ khả năng tương thích Express 4. [GHSA-6qrw-m8cv-hcxf](https://github.com/advisories/GHSA-6qrw-m8cv-hcxf) được xử lý bằng cách loại node-forge khỏi cây.

## Kiểm tra và giới hạn

- Node 24.23.0: cả hai module qua `npm ci`, lint, test và `npm ls --all`. Client build production thành công. Chrome headless kiểm tra Home, Login, Register, điều hướng và đường dẫn trực tiếp với 0 lỗi console hoặc lỗi trang.
- Server khởi động thật. Smoke test HTTP kiểm tra nội dung dạng văn bản và 404. Route hiện nhận chuỗi và không tạo truy vấn MongoDB. Các trang Login/Register hiện chỉ hiển thị giao diện cơ bản; repository chưa có xác thực, phân quyền hoặc logic kết nối database để kiểm thử tích hợp. Không dùng database production.
- `npm outdated` xác nhận một số major mới hơn của React, Router, ESLint và các gói khác. Giữ major React/Router để bảo toàn hành vi. ESLint 9 đã hết hỗ trợ và plugin React hiện khai báo tương thích đến ESLint 9. Audit hiện không báo lỗ hổng trên cây đã cài.
- Gitleaks 8.30.1 quét 19 commit và diff staged, không phát hiện secret theo bộ quy tắc đã chạy. Các file `.env` bị ignore, trừ mẫu cấu hình công khai.
- GitHub Actions của commit mã nguồn hoàn thành thành công. Trạng thái merge chính thức xem ở PR; báo cáo này được tạo trước khi thực hiện merge.

## Setup, thay đổi và rollback

Xem [README.md](README.md) để cài Node, chạy `npm ci`, start và build. npm là package manager dùng trong CI. Lockfile Yarn cũ được bỏ sau khi xác nhận không có workflow triển khai trong repo yêu cầu Yarn. Bỏ tracking server `node_modules` và client `.eslintcache`; dependencies local cài lại qua npm.

Danh sách file đầy đủ có tại [diff của bản vá](https://github.com/shaikowannasleep/Booking/commit/692148d6e84fc302ecfdae19b95d9b6f0d8c2eb5). Các nhóm file chính gồm cấu hình Vite/ESLint, entry JSX, bài test client, entry/route/test API, lockfile, `.gitignore`, `.nvmrc`, `.env.example`, README và cấu hình CI/Dependabot.

Rollback bằng PR `git revert` commit hoặc squash commit đã vào Master, rồi chạy CI. Rollback đưa dependency có cảnh báo trở lại nên cần đánh giá rủi ro trước khi triển khai. Khi PR còn mở, có thể dừng bằng cách giữ draft hoặc đóng PR.

## GitHub Advisory từ npm audit baseline

### client

| Package | Advisory trực tiếp và dải ảnh hưởng |
|---|---|
| `@adobe/css-tools` | [GHSA-prr3-c3m5-p7q2](https://github.com/advisories/GHSA-prr3-c3m5-p7q2) (`<4.3.2`) |
| `@babel/core` | [GHSA-4x5r-pxfx-6jf8](https://github.com/advisories/GHSA-4x5r-pxfx-6jf8) (`<=7.29.0`) |
| `@babel/helpers` | [GHSA-968p-4wvh-cqc8](https://github.com/advisories/GHSA-968p-4wvh-cqc8) (`<7.26.10`) |
| `@babel/plugin-transform-modules-systemjs` | [GHSA-fv7c-fp4j-7gwp](https://github.com/advisories/GHSA-fv7c-fp4j-7gwp) (`>=7.12.0 <=7.29.3`) |
| `@babel/runtime` | [GHSA-968p-4wvh-cqc8](https://github.com/advisories/GHSA-968p-4wvh-cqc8) (`<7.26.10`) |
| `@babel/runtime-corejs3` | [GHSA-968p-4wvh-cqc8](https://github.com/advisories/GHSA-968p-4wvh-cqc8) (`<7.26.10`) |
| `@tootallnate/once` | [GHSA-vpq2-c234-7xj6](https://github.com/advisories/GHSA-vpq2-c234-7xj6) (`<2.0.1`) |
| `ajv` | [GHSA-2g4f-4pwh-qvx6](https://github.com/advisories/GHSA-2g4f-4pwh-qvx6) (`<6.14.0`), [GHSA-2g4f-4pwh-qvx6](https://github.com/advisories/GHSA-2g4f-4pwh-qvx6) (`>=7.0.0-alpha.0 <8.18.0`) |
| `ansi-html` | [GHSA-whgm-jr23-g3j9](https://github.com/advisories/GHSA-whgm-jr23-g3j9) (`<0.0.8`) |
| `bn.js` | [GHSA-378v-28hj-76wf](https://github.com/advisories/GHSA-378v-28hj-76wf) (`>=5.0.0 <5.2.3`), [GHSA-378v-28hj-76wf](https://github.com/advisories/GHSA-378v-28hj-76wf) (`<4.12.3`) |
| `body-parser` | [GHSA-qwcr-r2fm-qrc7](https://github.com/advisories/GHSA-qwcr-r2fm-qrc7) (`<1.20.3`), [GHSA-v422-hmwv-36x6](https://github.com/advisories/GHSA-v422-hmwv-36x6) (`<1.20.6`), [GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828) (`<1.20.9`) |
| `brace-expansion` | [GHSA-v6h2-p8h4-qcjw](https://github.com/advisories/GHSA-v6h2-p8h4-qcjw) (`>=1.0.0 <=1.1.11`), [GHSA-f886-m6hf-6m8v](https://github.com/advisories/GHSA-f886-m6hf-6m8v) (`<1.1.13`), [GHSA-3jxr-9vmj-r5cp](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp) (`<1.1.16`), [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg) (`<1.1.17`), [GHSA-rgw5-rvv9-x895](https://github.com/advisories/GHSA-rgw5-rvv9-x895) (`<1.1.18`), [GHSA-q2hr-2g5m-vwhr](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) (`<1.1.21`), [GHSA-qhr7-859c-m2p7](https://github.com/advisories/GHSA-qhr7-859c-m2p7) (`<1.1.20`), [GHSA-6j4f-fj2g-mc7p](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) (`<1.1.19`) |
| `braces` | [GHSA-grv7-fg5c-xmjg](https://github.com/advisories/GHSA-grv7-fg5c-xmjg) (`<3.0.3`) |
| `browserslist` | [GHSA-w8qv-6jwh-64r5](https://github.com/advisories/GHSA-w8qv-6jwh-64r5) (`>=4.0.0 <4.16.5`), [GHSA-c83g-rgw3-j3cx](https://github.com/advisories/GHSA-c83g-rgw3-j3cx) (`<=4.28.6`), [GHSA-73wf-gq98-2v4g](https://github.com/advisories/GHSA-73wf-gq98-2v4g) (`<=4.28.6`) |
| `cipher-base` | [GHSA-cpq7-6gpm-g9rc](https://github.com/advisories/GHSA-cpq7-6gpm-g9rc) (`<=1.0.4`) |
| `compression` | [GHSA-vc2v-76pw-4v95](https://github.com/advisories/GHSA-vc2v-76pw-4v95) (`<1.8.2`) |
| `cookie` | [GHSA-pxg6-pf52-xh8x](https://github.com/advisories/GHSA-pxg6-pf52-xh8x) (`<0.7.0`) |
| `cross-spawn` | [GHSA-3xgq-45jj-v275](https://github.com/advisories/GHSA-3xgq-45jj-v275) (`<6.0.6`), [GHSA-3xgq-45jj-v275](https://github.com/advisories/GHSA-3xgq-45jj-v275) (`>=7.0.0 <7.0.5`), [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) (`<6.0.7`), [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) (`>=7.0.0 <7.1.0`) |
| `decode-uri-component` | [GHSA-vcc3-ghjq-m6fr](https://github.com/advisories/GHSA-vcc3-ghjq-m6fr) (`<=0.4.2`), [GHSA-qr28-fpjm-wq7f](https://github.com/advisories/GHSA-qr28-fpjm-wq7f) (`<=0.5.0`) |
| `ejs` | [GHSA-phwq-j96m-2c2q](https://github.com/advisories/GHSA-phwq-j96m-2c2q) (`<3.1.7`), [GHSA-ghr5-ch3p-vcr6](https://github.com/advisories/GHSA-ghr5-ch3p-vcr6) (`<3.1.10`) |
| `elliptic` | [GHSA-vjh7-7g9h-fjfh](https://github.com/advisories/GHSA-vjh7-7g9h-fjfh) (`<=6.6.0`), [GHSA-f7q4-pwc6-w24p](https://github.com/advisories/GHSA-f7q4-pwc6-w24p) (`>=4.0.0 <=6.5.6`), [GHSA-977x-g7h5-7qgw](https://github.com/advisories/GHSA-977x-g7h5-7qgw) (`>=2.0.0 <=6.5.6`), [GHSA-49q7-c7j4-3p7m](https://github.com/advisories/GHSA-49q7-c7j4-3p7m) (`>=5.2.1 <=6.5.6`), [GHSA-fc9h-whq2-v747](https://github.com/advisories/GHSA-fc9h-whq2-v747) (`<6.6.0`), [GHSA-434g-2637-qmqr](https://github.com/advisories/GHSA-434g-2637-qmqr) (`<6.5.6`), [GHSA-848j-6mx2-7j84](https://github.com/advisories/GHSA-848j-6mx2-7j84) (`<=6.6.1`) |
| `es5-ext` | [GHSA-4gmj-3p3h-gm8h](https://github.com/advisories/GHSA-4gmj-3p3h-gm8h) (`>=0.10.0 <0.10.63`) |
| `express` | [GHSA-qw6h-vgh9-j6wx](https://github.com/advisories/GHSA-qw6h-vgh9-j6wx) (`<4.20.0`), [GHSA-rv95-896h-c2vc](https://github.com/advisories/GHSA-rv95-896h-c2vc) (`<4.19.2`) |
| `flatted` | [GHSA-25h7-pfq9-p65f](https://github.com/advisories/GHSA-25h7-pfq9-p65f) (`<3.4.0`), [GHSA-rf6f-7fwh-wjgh](https://github.com/advisories/GHSA-rf6f-7fwh-wjgh) (`<=3.4.1`) |
| `follow-redirects` | [GHSA-cxjh-pqwp-8mfp](https://github.com/advisories/GHSA-cxjh-pqwp-8mfp) (`<=1.15.5`), [GHSA-jchw-25xp-jwwc](https://github.com/advisories/GHSA-jchw-25xp-jwwc) (`<1.15.4`), [GHSA-r4q5-vmmm-2653](https://github.com/advisories/GHSA-r4q5-vmmm-2653) (`<=1.15.11`) |
| `form-data` | [GHSA-fjxv-7rqg-78g4](https://github.com/advisories/GHSA-fjxv-7rqg-78g4) (`>=3.0.0 <3.0.4`), [GHSA-hmw2-7cc7-3qxx](https://github.com/advisories/GHSA-hmw2-7cc7-3qxx) (`>=3.0.0 <3.0.5`) |
| `http-proxy-middleware` | [GHSA-c7qv-q95q-8v27](https://github.com/advisories/GHSA-c7qv-q95q-8v27) (`<2.0.7`), [GHSA-64mm-vxmg-q3vj](https://github.com/advisories/GHSA-64mm-vxmg-q3vj) (`>=0.16.0 <2.0.10`), [GHSA-hvp5-3mrg-q5hg](https://github.com/advisories/GHSA-hvp5-3mrg-q5hg) (`>=0.8.0 <2.0.12`) |
| `immer` | [GHSA-c36v-fmgq-m8hx](https://github.com/advisories/GHSA-c36v-fmgq-m8hx) (`>=7.0.0 <9.0.6`), [GHSA-33f9-j839-rf8h](https://github.com/advisories/GHSA-33f9-j839-rf8h) (`>=7.0.0 <9.0.6`) |
| `ip` | [GHSA-2p57-rm9w-gvfp](https://github.com/advisories/GHSA-2p57-rm9w-gvfp) (`<=2.0.1`), [GHSA-78xj-cgh5-2h22](https://github.com/advisories/GHSA-78xj-cgh5-2h22) (`<1.1.9`) |
| `js-yaml` | [GHSA-mh29-5h37-fv8m](https://github.com/advisories/GHSA-mh29-5h37-fv8m) (`<3.14.2`), [GHSA-h67p-54hq-rp68](https://github.com/advisories/GHSA-h67p-54hq-rp68) (`<3.15.0`), [GHSA-52cp-r559-cp3m](https://github.com/advisories/GHSA-52cp-r559-cp3m) (`>=3.0.0 <3.15.0`), [GHSA-5p4m-2wfm-xmqj](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj) (`>=3.0.0 <3.15.1`), [GHSA-2883-xcg3-v3hh](https://github.com/advisories/GHSA-2883-xcg3-v3hh) (`>=3.0.0 <3.15.2`) |
| `jsonpath` | [GHSA-6c59-mwgh-r2x6](https://github.com/advisories/GHSA-6c59-mwgh-r2x6) (`<1.2.0`), [GHSA-87r5-mp6g-5w5j](https://github.com/advisories/GHSA-87r5-mp6g-5w5j) (`<=1.2.1`) |
| `loader-utils` | [GHSA-76p3-8jx3-jpfq](https://github.com/advisories/GHSA-76p3-8jx3-jpfq) (`>=2.0.0 <2.0.3`), [GHSA-3rfm-jhwj-7488](https://github.com/advisories/GHSA-3rfm-jhwj-7488) (`>=2.0.0 <2.0.4`), [GHSA-hhq3-ff78-jv3g](https://github.com/advisories/GHSA-hhq3-ff78-jv3g) (`>=2.0.0 <2.0.4`) |
| `lodash` | [GHSA-r5fr-rjxr-66jc](https://github.com/advisories/GHSA-r5fr-rjxr-66jc) (`>=4.0.0 <=4.17.23`), [GHSA-xxjr-mmjv-4gpg](https://github.com/advisories/GHSA-xxjr-mmjv-4gpg) (`>=4.0.0 <=4.17.22`) |
| `lodash.template` | [GHSA-35jh-r3h4-6jhm](https://github.com/advisories/GHSA-35jh-r3h4-6jhm) (`<=4.5.0`), [GHSA-r5fr-rjxr-66jc](https://github.com/advisories/GHSA-r5fr-rjxr-66jc) (`>=4.0.0 <4.18.0`) |
| `micromatch` | [GHSA-952p-6rrq-rcjv](https://github.com/advisories/GHSA-952p-6rrq-rcjv) (`<4.0.8`) |
| `minimatch` | [GHSA-f8q6-p94x-37v3](https://github.com/advisories/GHSA-f8q6-p94x-37v3) (`<3.0.5`), [GHSA-3ppc-4f35-3m26](https://github.com/advisories/GHSA-3ppc-4f35-3m26) (`<3.1.3`), [GHSA-7r86-cg39-jmmj](https://github.com/advisories/GHSA-7r86-cg39-jmmj) (`<3.1.3`), [GHSA-23c5-xmqv-rm74](https://github.com/advisories/GHSA-23c5-xmqv-rm74) (`<3.1.4`) |
| `nanoid` | [GHSA-mwcw-c2x4-8c55](https://github.com/advisories/GHSA-mwcw-c2x4-8c55) (`<3.3.8`), [GHSA-28wg-ghj8-5hjv](https://github.com/advisories/GHSA-28wg-ghj8-5hjv) (`<3.3.16`), [GHSA-2v37-7h3g-55p8](https://github.com/advisories/GHSA-2v37-7h3g-55p8) (`<3.3.18`), [GHSA-xwg4-73v4-xw9w](https://github.com/advisories/GHSA-xwg4-73v4-xw9w) (`<3.3.12`) |
| `node-forge` | [GHSA-5rrq-pxf6-6jx5](https://github.com/advisories/GHSA-5rrq-pxf6-6jx5) (`<1.0.0`), [GHSA-gf8q-jrpm-jvxq](https://github.com/advisories/GHSA-gf8q-jrpm-jvxq) (`<1.0.0`), [GHSA-2r2c-g63r-vccr](https://github.com/advisories/GHSA-2r2c-g63r-vccr) (`<1.3.0`), [GHSA-8fr3-hfg3-gpgp](https://github.com/advisories/GHSA-8fr3-hfg3-gpgp) (`<1.0.0`), [GHSA-x4jg-mjrx-434g](https://github.com/advisories/GHSA-x4jg-mjrx-434g) (`<1.3.0`), [GHSA-cfm4-qjh2-4765](https://github.com/advisories/GHSA-cfm4-qjh2-4765) (`<1.3.0`), [GHSA-554w-wpv2-vw27](https://github.com/advisories/GHSA-554w-wpv2-vw27) (`<1.3.2`), [GHSA-5gfm-wpxj-wjgq](https://github.com/advisories/GHSA-5gfm-wpxj-wjgq) (`<1.3.2`), [GHSA-65ch-62r8-g69g](https://github.com/advisories/GHSA-65ch-62r8-g69g) (`<1.3.2`), [GHSA-2328-f5f3-gj25](https://github.com/advisories/GHSA-2328-f5f3-gj25) (`<=1.3.3`), [GHSA-q67f-28xg-22rw](https://github.com/advisories/GHSA-q67f-28xg-22rw) (`<1.4.0`), [GHSA-5m6q-g25r-mvwx](https://github.com/advisories/GHSA-5m6q-g25r-mvwx) (`<1.4.0`), [GHSA-ppp5-5v6c-4jwp](https://github.com/advisories/GHSA-ppp5-5v6c-4jwp) (`<1.4.0`), [GHSA-4642-5mcj-2rqw](https://github.com/advisories/GHSA-4642-5mcj-2rqw) (`<=1.4.0`), [GHSA-6wvx-3r32-xmcg](https://github.com/advisories/GHSA-6wvx-3r32-xmcg) (`<=1.4.0`), [GHSA-525v-9gp9-w22h](https://github.com/advisories/GHSA-525v-9gp9-w22h) (`<=1.4.0`), [GHSA-7wch-p9px-956x](https://github.com/advisories/GHSA-7wch-p9px-956x) (`<=1.4.0`), [GHSA-h6cr-wjv9-3cpp](https://github.com/advisories/GHSA-h6cr-wjv9-3cpp) (`<=1.4.0`), [GHSA-4487-j8r4-4g2f](https://github.com/advisories/GHSA-4487-j8r4-4g2f) (`<=1.4.0`), [GHSA-5cwg-6vw7-rj6p](https://github.com/advisories/GHSA-5cwg-6vw7-rj6p) (`<=1.4.0`), [GHSA-jc66-7q78-782g](https://github.com/advisories/GHSA-jc66-7q78-782g) (`<=1.4.0`), [GHSA-8hrf-8g6f-7xwp](https://github.com/advisories/GHSA-8hrf-8g6f-7xwp) (`<=1.4.0`), [GHSA-hqq3-7jhf-c5jx](https://github.com/advisories/GHSA-hqq3-7jhf-c5jx) (`<=1.4.0`), [GHSA-5x38-2vff-x55p](https://github.com/advisories/GHSA-5x38-2vff-x55p) (`<=1.4.0`), [GHSA-9wg5-mj3p-v49q](https://github.com/advisories/GHSA-9wg5-mj3p-v49q) (`<=1.4.0`), [GHSA-2vgq-wchc-25w7](https://github.com/advisories/GHSA-2vgq-wchc-25w7) (`<=1.4.0`), [GHSA-h46v-rmh6-fq4f](https://github.com/advisories/GHSA-h46v-rmh6-fq4f) (`<=1.4.0`), [GHSA-rhr8-3pm8-cq29](https://github.com/advisories/GHSA-rhr8-3pm8-cq29) (`<=1.4.0`), [GHSA-6qrw-m8cv-hcxf](https://github.com/advisories/GHSA-6qrw-m8cv-hcxf) (`<=1.4.0`), [GHSA-6889-vf6x-f3g5](https://github.com/advisories/GHSA-6889-vf6x-f3g5) (`<=1.4.2`), [GHSA-w4xr-hqv8-ch44](https://github.com/advisories/GHSA-w4xr-hqv8-ch44) (`<=1.4.2`), [GHSA-j8rw-jp99-435v](https://github.com/advisories/GHSA-j8rw-jp99-435v) (`<=1.4.2`), [GHSA-6cv4-p8m7-4r25](https://github.com/advisories/GHSA-6cv4-p8m7-4r25) (`>=0.1.2 <=1.4.2`), [GHSA-2g46-22mc-6gwp](https://github.com/advisories/GHSA-2g46-22mc-6gwp) (`<=1.4.0`), [GHSA-w73w-hhm4-q25p](https://github.com/advisories/GHSA-w73w-hhm4-q25p) (`<=1.4.3`) |
| `nth-check` | [GHSA-rp65-9cf3-cjxr](https://github.com/advisories/GHSA-rp65-9cf3-cjxr) (`<2.0.1`) |
| `on-headers` | [GHSA-76c9-3jph-rj3q](https://github.com/advisories/GHSA-76c9-3jph-rj3q) (`<1.1.0`) |
| `path-to-regexp` | [GHSA-9wv6-86v2-598j](https://github.com/advisories/GHSA-9wv6-86v2-598j) (`>=0.2.0 <1.9.0`), [GHSA-9wv6-86v2-598j](https://github.com/advisories/GHSA-9wv6-86v2-598j) (`<0.1.10`), [GHSA-rhx6-c78j-4q9w](https://github.com/advisories/GHSA-rhx6-c78j-4q9w) (`<0.1.12`), [GHSA-37ch-88jc-xwx2](https://github.com/advisories/GHSA-37ch-88jc-xwx2) (`<0.1.13`) |
| `pbkdf2` | [GHSA-h7cp-r72f-jxh6](https://github.com/advisories/GHSA-h7cp-r72f-jxh6) (`>=3.0.10 <=3.1.2`), [GHSA-v62p-rq8g-8h59](https://github.com/advisories/GHSA-v62p-rq8g-8h59) (`>=1.0.0 <=3.1.2`), [GHSA-477h-4r7f-fvrx](https://github.com/advisories/GHSA-477h-4r7f-fvrx) (`<=3.1.6`) |
| `picomatch` | [GHSA-3v7f-55p6-f55p](https://github.com/advisories/GHSA-3v7f-55p6-f55p) (`<2.3.2`), [GHSA-c2c7-rcm5-vvqj](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj) (`<2.3.2`) |
| `postcss` | [GHSA-7fh5-64p2-3v2j](https://github.com/advisories/GHSA-7fh5-64p2-3v2j) (`<8.4.31`), [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) (`<8.5.10`), [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) (`<=8.5.11`), [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) (`<=8.5.22`), [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) (`<=8.5.17`) |
| `postcss-selector-parser` | [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) (`<6.1.5`) |
| `proxy-addr` | [GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) (`>=1.1.0 <2.0.8`) |
| `qs` | [GHSA-w7fw-mjwx-w883](https://github.com/advisories/GHSA-w7fw-mjwx-w883) (`>=6.7.0 <=6.14.1`), [GHSA-6rw7-vpxm-498p](https://github.com/advisories/GHSA-6rw7-vpxm-498p) (`<6.14.1`), [GHSA-q8mj-m7cp-5q26](https://github.com/advisories/GHSA-q8mj-m7cp-5q26) (`>=6.11.1 <=6.15.1`), [GHSA-4mjr-xmp4-gh2g](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g) (`>=2.2.5 <6.16.0`), [GHSA-6pq8-jhm2-2vcw](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) (`>=6.7.0 <=6.16.0`) |
| `rollup` | [GHSA-gcx4-mw62-g8wm](https://github.com/advisories/GHSA-gcx4-mw62-g8wm) (`<2.79.2`), [GHSA-mw96-cpmx-2vgc](https://github.com/advisories/GHSA-mw96-cpmx-2vgc) (`<2.80.0`) |
| `semver` | [GHSA-c2qf-rxjj-qqgw](https://github.com/advisories/GHSA-c2qf-rxjj-qqgw) (`>=7.0.0 <7.5.2`) |
| `send` | [GHSA-m6fv-jmcg-4jfg](https://github.com/advisories/GHSA-m6fv-jmcg-4jfg) (`<0.19.0`) |
| `serialize-javascript` | [GHSA-5c6j-r48x-rmvq](https://github.com/advisories/GHSA-5c6j-r48x-rmvq) (`<=7.0.2`), [GHSA-qj8w-gfj5-8c6v](https://github.com/advisories/GHSA-qj8w-gfj5-8c6v) (`>=5.0.0 <7.0.5`), [GHSA-m5mm-p8h7-m29v](https://github.com/advisories/GHSA-m5mm-p8h7-m29v) (`<7.1.3`) |
| `serve-static` | [GHSA-cm22-4g7w-348p](https://github.com/advisories/GHSA-cm22-4g7w-348p) (`<1.16.0`) |
| `sha.js` | [GHSA-95m3-7q98-8xr5](https://github.com/advisories/GHSA-95m3-7q98-8xr5) (`<=2.4.11`) |
| `shell-quote` | [GHSA-g4rg-993r-mgx7](https://github.com/advisories/GHSA-g4rg-993r-mgx7) (`>=1.6.3 <=1.7.2`), [GHSA-w7jw-789q-3m8p](https://github.com/advisories/GHSA-w7jw-789q-3m8p) (`>=1.1.0 <=1.8.3`), [GHSA-395f-4hp3-45gv](https://github.com/advisories/GHSA-395f-4hp3-45gv) (`<=1.8.4`) |
| `source-map-js` | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) (`>=1.0.0 <1.2.2`) |
| `svgo` | [GHSA-2p49-hgcm-8545](https://github.com/advisories/GHSA-2p49-hgcm-8545) (`>=1.0.0 <2.8.3`), [GHSA-4vpr-x523-8j87](https://github.com/advisories/GHSA-4vpr-x523-8j87) (`>=1.0.0 <2.8.4`), [GHSA-w27v-7q3p-w38r](https://github.com/advisories/GHSA-w27v-7q3p-w38r) (`>=1.0.0 <2.8.4`) |
| `tar` | [GHSA-f5x3-32g6-xq36](https://github.com/advisories/GHSA-f5x3-32g6-xq36) (`<6.2.1`), [GHSA-34x7-hfp2-rc4v](https://github.com/advisories/GHSA-34x7-hfp2-rc4v) (`<7.5.7`), [GHSA-8qq5-rm4j-mr97](https://github.com/advisories/GHSA-8qq5-rm4j-mr97) (`<=7.5.2`), [GHSA-83g3-92jg-28cx](https://github.com/advisories/GHSA-83g3-92jg-28cx) (`<7.5.8`), [GHSA-qffp-2rhf-9h96](https://github.com/advisories/GHSA-qffp-2rhf-9h96) (`<=7.5.9`), [GHSA-9ppj-qmqm-q256](https://github.com/advisories/GHSA-9ppj-qmqm-q256) (`<=7.5.10`), [GHSA-r6q2-hw4h-h46w](https://github.com/advisories/GHSA-r6q2-hw4h-h46w) (`<=7.5.3`), [GHSA-vmf3-w455-68vh](https://github.com/advisories/GHSA-vmf3-w455-68vh) (`<=7.5.15`), [GHSA-w8wr-v893-vjvp](https://github.com/advisories/GHSA-w8wr-v893-vjvp) (`<=7.5.17`), [GHSA-23hp-3jrh-7fpw](https://github.com/advisories/GHSA-23hp-3jrh-7fpw) (`<=7.5.18`), [GHSA-8x88-c5mf-7j5w](https://github.com/advisories/GHSA-8x88-c5mf-7j5w) (`<=7.5.17`), [GHSA-gvwx-54wh-qm9j](https://github.com/advisories/GHSA-gvwx-54wh-qm9j) (`<=7.5.16`), [GHSA-r292-9mhp-454m](https://github.com/advisories/GHSA-r292-9mhp-454m) (`<=7.5.20`) |
| `terser` | [GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) (`>=5.0.0 <5.51.3`), [GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) (`<4.8.2`) |
| `underscore` | [GHSA-qpx9-hpmf-5gmw](https://github.com/advisories/GHSA-qpx9-hpmf-5gmw) (`<=1.13.7`) |
| `uuid` | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) (`<11.1.1`) |
| `webpack-dev-middleware` | [GHSA-wr3j-pwj9-hqq6](https://github.com/advisories/GHSA-wr3j-pwj9-hqq6) (`<=5.3.3`), [GHSA-g84c-rxfj-3j2c](https://github.com/advisories/GHSA-g84c-rxfj-3j2c) (`<7.4.6`) |
| `webpack-dev-server` | [GHSA-9jgg-88mc-972h](https://github.com/advisories/GHSA-9jgg-88mc-972h) (`<=5.2.0`), [GHSA-4v9v-hfq4-rm2v](https://github.com/advisories/GHSA-4v9v-hfq4-rm2v) (`<=5.2.0`), [GHSA-79cf-xcqc-c78w](https://github.com/advisories/GHSA-79cf-xcqc-c78w) (`<=5.2.3`), [GHSA-mx8g-39q3-5c79](https://github.com/advisories/GHSA-mx8g-39q3-5c79) (`<5.2.5`), [GHSA-f5vj-f2hx-8m93](https://github.com/advisories/GHSA-f5vj-f2hx-8m93) (`<=5.2.5`), [GHSA-m28w-2pqf-7qgj](https://github.com/advisories/GHSA-m28w-2pqf-7qgj) (`<=5.2.5`) |
| `websocket-driver` | [GHSA-mp7j-qc5w-4988](https://github.com/advisories/GHSA-mp7j-qc5w-4988) (`<0.7.5`), [GHSA-xv26-6w52-cph6](https://github.com/advisories/GHSA-xv26-6w52-cph6) (`<0.7.5`), [GHSA-c4gv-fww2-jp3r](https://github.com/advisories/GHSA-c4gv-fww2-jp3r) (`<0.8.0`), [GHSA-v36f-rjg3-3v46](https://github.com/advisories/GHSA-v36f-rjg3-3v46) (`<0.8.0`), [GHSA-9g4r-f5gq-qjrr](https://github.com/advisories/GHSA-9g4r-f5gq-qjrr) (`<0.8.0`), [GHSA-7487-9gcw-9w8w](https://github.com/advisories/GHSA-7487-9gcw-9w8w) (`<0.8.1`), [GHSA-v674-7268-hvqh](https://github.com/advisories/GHSA-v674-7268-hvqh) (`<0.8.1`) |
| `ws` | [GHSA-3h5v-q93c-6h6q](https://github.com/advisories/GHSA-3h5v-q93c-6h6q) (`>=7.0.0 <7.5.10`), [GHSA-3h5v-q93c-6h6q](https://github.com/advisories/GHSA-3h5v-q93c-6h6q) (`>=6.0.0 <6.2.3`), [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p) (`>=7.0.0 <7.5.11`), [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p) (`>=6.0.0 <6.2.4`), [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) (`>=7.0.0 <7.5.14`), [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) (`>=6.0.0 <6.2.7`) |
| `yaml` | [GHSA-48c2-rrv3-qjmp](https://github.com/advisories/GHSA-48c2-rrv3-qjmp) (`>=1.0.0 <1.10.3`) |

### sever

| Package | Advisory trực tiếp và dải ảnh hưởng |
|---|---|
| `body-parser` | [GHSA-qwcr-r2fm-qrc7](https://github.com/advisories/GHSA-qwcr-r2fm-qrc7) (`<1.20.3`), [GHSA-v422-hmwv-36x6](https://github.com/advisories/GHSA-v422-hmwv-36x6) (`<1.20.6`), [GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828) (`<1.20.9`) |
| `brace-expansion` | [GHSA-v6h2-p8h4-qcjw](https://github.com/advisories/GHSA-v6h2-p8h4-qcjw) (`>=1.0.0 <=1.1.11`), [GHSA-f886-m6hf-6m8v](https://github.com/advisories/GHSA-f886-m6hf-6m8v) (`<1.1.13`), [GHSA-3jxr-9vmj-r5cp](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp) (`<1.1.16`), [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg) (`<1.1.17`), [GHSA-rgw5-rvv9-x895](https://github.com/advisories/GHSA-rgw5-rvv9-x895) (`<1.1.18`), [GHSA-q2hr-2g5m-vwhr](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) (`<1.1.21`), [GHSA-qhr7-859c-m2p7](https://github.com/advisories/GHSA-qhr7-859c-m2p7) (`<1.1.20`), [GHSA-6j4f-fj2g-mc7p](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) (`<1.1.19`) |
| `braces` | [GHSA-grv7-fg5c-xmjg](https://github.com/advisories/GHSA-grv7-fg5c-xmjg) (`<3.0.3`) |
| `cookie` | [GHSA-pxg6-pf52-xh8x](https://github.com/advisories/GHSA-pxg6-pf52-xh8x) (`<0.7.0`) |
| `express` | [GHSA-qw6h-vgh9-j6wx](https://github.com/advisories/GHSA-qw6h-vgh9-j6wx) (`<4.20.0`), [GHSA-rv95-896h-c2vc](https://github.com/advisories/GHSA-rv95-896h-c2vc) (`<4.19.2`) |
| `minimatch` | [GHSA-3ppc-4f35-3m26](https://github.com/advisories/GHSA-3ppc-4f35-3m26) (`<3.1.3`), [GHSA-7r86-cg39-jmmj](https://github.com/advisories/GHSA-7r86-cg39-jmmj) (`<3.1.3`), [GHSA-23c5-xmqv-rm74](https://github.com/advisories/GHSA-23c5-xmqv-rm74) (`<3.1.4`) |
| `mongoose` | [GHSA-m7xq-9374-9rvx](https://github.com/advisories/GHSA-m7xq-9374-9rvx) (`>=8.0.0-rc0 <8.8.3`), [GHSA-vg7j-7cwx-8wgw](https://github.com/advisories/GHSA-vg7j-7cwx-8wgw) (`>=8.0.0-rc0 <8.9.5`), [GHSA-wpg9-53fq-2r8h](https://github.com/advisories/GHSA-wpg9-53fq-2r8h) (`>=8.0.0 <=8.22.0`), [GHSA-664h-wqgq-64gw](https://github.com/advisories/GHSA-664h-wqgq-64gw) (`>=8.0.0 <8.24.1`), [GHSA-gg4r-jv3p-qx3c](https://github.com/advisories/GHSA-gg4r-jv3p-qx3c) (`>=8.0.0 <8.24.7`), [GHSA-pcrw-h46h-c93h](https://github.com/advisories/GHSA-pcrw-h46h-c93h) (`>=8.0.0 <8.24.3`), [GHSA-wr5m-5jph-8m96](https://github.com/advisories/GHSA-wr5m-5jph-8m96) (`>=8.0.0 <8.24.7`), [GHSA-8332-j7wj-wjw4](https://github.com/advisories/GHSA-8332-j7wj-wjw4) (`>=8.0.0 <8.24.7`), [GHSA-6972-9mcm-vhwj](https://github.com/advisories/GHSA-6972-9mcm-vhwj) (`>=8.0.0 <8.24.7`) |
| `morgan` | [GHSA-4vj7-5mj6-jm8m](https://github.com/advisories/GHSA-4vj7-5mj6-jm8m) (`>=1.2.0 <=1.10.1`), [GHSA-jxfw-x594-9x9m](https://github.com/advisories/GHSA-jxfw-x594-9x9m) (`<1.12.0`), [GHSA-9f6g-j8ch-79g4](https://github.com/advisories/GHSA-9f6g-j8ch-79g4) (`<1.12.1`) |
| `on-headers` | [GHSA-76c9-3jph-rj3q](https://github.com/advisories/GHSA-76c9-3jph-rj3q) (`<1.1.0`) |
| `path-to-regexp` | [GHSA-9wv6-86v2-598j](https://github.com/advisories/GHSA-9wv6-86v2-598j) (`<0.1.10`), [GHSA-rhx6-c78j-4q9w](https://github.com/advisories/GHSA-rhx6-c78j-4q9w) (`<0.1.12`), [GHSA-37ch-88jc-xwx2](https://github.com/advisories/GHSA-37ch-88jc-xwx2) (`<0.1.13`) |
| `picomatch` | [GHSA-3v7f-55p6-f55p](https://github.com/advisories/GHSA-3v7f-55p6-f55p) (`<2.3.2`), [GHSA-c2c7-rcm5-vvqj](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj) (`<2.3.2`) |
| `proxy-addr` | [GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) (`>=1.1.0 <2.0.8`) |
| `qs` | [GHSA-w7fw-mjwx-w883](https://github.com/advisories/GHSA-w7fw-mjwx-w883) (`>=6.7.0 <=6.14.1`), [GHSA-6rw7-vpxm-498p](https://github.com/advisories/GHSA-6rw7-vpxm-498p) (`<6.14.1`), [GHSA-4mjr-xmp4-gh2g](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g) (`>=2.2.5 <6.16.0`), [GHSA-6pq8-jhm2-2vcw](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) (`>=6.7.0 <=6.16.0`) |
| `send` | [GHSA-m6fv-jmcg-4jfg](https://github.com/advisories/GHSA-m6fv-jmcg-4jfg) (`<0.19.0`) |
| `serve-static` | [GHSA-cm22-4g7w-348p](https://github.com/advisories/GHSA-cm22-4g7w-348p) (`<1.16.0`) |
