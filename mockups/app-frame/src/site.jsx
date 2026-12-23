import * as React from "react"

import { HexBoard, HexLegend } from "@/blocks/hex-board"
import { SiteHeader } from "@/blocks/site-header"
import { Button } from "@/components/ui/button"

import { Brand, Language, Theme, useMock } from "./shared.jsx"

const CTA = "bg-cta text-cta-foreground hover:bg-cta/90"

/* A proposal for the first two screens of the website: the product at work is the picture. */
export function Site() {
  const { t } = useMock()
  const bad = new Set([17, 58, 83])
  const POINTS = [t("Article number", "Mã hàng"), t("Material", "Vật liệu"), t("Test date", "Ngày thử"), t("Signature", "Chữ ký"), t("Limit value", "Giá trị giới hạn"), t("Laboratory", "Phòng thí nghiệm")]
  const cells = Array.from({ length: 104 }, (_, i) => {
    const tone = bad.has(i) ? "alert" : i > 99 ? "wait" : "done"
    return { tone, label: `${POINTS[i % 6]}: ${tone === "alert" ? t("does not match", "không khớp") : tone === "wait" ? t("being checked", "đang kiểm") : t("matches", "khớp")}` }
  })
  const demo = <Button className={`${CTA} h-12 px-6 text-base`}>{t("Book a demo", "Đặt lịch demo")}</Button>
  const doc = (title, rows) => (
    <div className="bg-card rounded-xl border p-5">
      <p className="pb-3 font-semibold">{title}</p>
      <dl className="divide-border divide-y text-sm">
        {rows.map(([k, v, hit]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted-foreground">{k}</dt>
            <dd className={hit ? "bg-destructive-soft text-destructive-soft-foreground rounded px-1.5 font-semibold tabular-nums" : "font-medium tabular-nums"}>{v}</dd></div>
        ))}
      </dl>
    </div>
  )
  const art = t("Article number", "Mã hàng"), mat = t("Material", "Vật liệu"), date = t("Test date", "Ngày thử")
  return (
    <>
      <div className="dark bg-brand-900 from-brand-900 to-background text-foreground bg-linear-160">
        <SiteHeader
          className="static! border-b-0! before:hidden"
          brand={<Brand name="LeanWise AI" />}
          items={[[t("Product", "Sản phẩm"), "product"], [t("Customers", "Khách hàng"), "customers"], [t("Pricing", "Bảng giá"), "pricing"], [t("Company", "Công ty"), "company"]].map(([title, id]) => ({ title, href: `#${id}` }))}
          actions={<><Theme /><Language className="max-[479.98px]:px-1" /></>}
          cta={<Button size="sm" className={`${CTA} px-2.5`}>{t("Book a demo", "Đặt lịch demo")}</Button>}
        />
        <section className="lw-container grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="headline text-4xl leading-[1.08] lg:text-6xl">{t("Three mistakes in 104 checks. Found before you submit.", "Ba lỗi trong 104 điểm kiểm. Tìm ra trước khi bạn nộp.")}</h1>
            <p className="text-muted-foreground max-w-[46ch] text-lg">{t("LeanWise reads your compliance package, compares every value with the buyer's standard and shows you the ones that do not match.", "LeanWise đọc bộ hồ sơ tuân thủ, đối chiếu từng giá trị với tiêu chuẩn của bên mua và chỉ ra những chỗ không khớp.")}</p>
            {demo}
          </div>
          <div className="flex flex-col gap-5">
            <HexBoard cells={cells} rows={8} label={t("One compliance package, 104 checks: 97 match, 3 do not, 4 being checked", "Một bộ hồ sơ, 104 điểm kiểm: 97 khớp, 3 không khớp, 4 đang kiểm")} caption={t("One cell is one check in one package.", "Mỗi ô là một điểm kiểm trong một bộ hồ sơ.")} />
            <HexLegend items={[
              { tone: "done", value: 97, label: t("Match", "Khớp") }, { tone: "alert", value: 3, label: t("Do not match", "Không khớp") }, { tone: "wait", value: 4, label: t("Being checked", "Đang kiểm") },
            ]} />
          </div>
        </section>
      </div>
      <section className="bg-background">
        <div className="lw-container grid items-center gap-8 py-12 lg:grid-cols-[1fr_1.5fr] lg:gap-14 lg:py-20">
          <div className="flex flex-col gap-4">
            <h2 className="headline text-3xl leading-[1.12] lg:text-4xl">{t("This is one of the three.", "Đây là một trong ba lỗi đó.")}</h2>
            <p className="text-muted-foreground max-w-[42ch] text-base">{t("Two digits changed places between the standard and the test report. By eye it is easy to miss.", "Hai chữ số bị đảo giữa tiêu chuẩn và báo cáo thử nghiệm. Đọc bằng mắt rất dễ bỏ sót.")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {doc(t("The buyer's standard", "Tiêu chuẩn của bên mua"), [[art, "504.118.20", true], [mat, t("Oak, solid", "Gỗ sồi")], [date, "12/12/2026"]])}
            {doc(t("Your test report", "Báo cáo thử nghiệm của bạn"), [[art, "504.118.02", true], [mat, t("Oak, solid", "Gỗ sồi")], [date, "12/12/2026"]])}
          </div>
        </div>
      </section>
    </>
  )
}
