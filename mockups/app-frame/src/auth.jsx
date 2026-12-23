import * as React from "react"
import { AlertCircleIcon, CheckIcon, ChevronRightIcon, ClockIcon, MailIcon, PlusIcon } from "lucide-react"

import { HexBoard } from "@/blocks/hex-board"
import { LoginCard } from "@/blocks/login-card"
import { PasswordInput } from "@/blocks/password-input"
import { Timeline } from "@/blocks/timeline"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

import { APPS, cellsOf, COMPANIES, USER } from "./data.js"
import { Brand, CompanyLine, Initials, Language, Theme, useMock } from "./shared.jsx"

const BIG = "h-11 w-full text-base md:text-sm"
const LINK = "h-auto p-0 underline underline-offset-4"

const Google = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.2 3.5-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.7c1.8 0 3.3.6 4.6 1.8L20 3.1A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-5 6.7-5z" />
  </svg>
)
const Microsoft = () => (
  <svg viewBox="0 0 21 21" aria-hidden="true" className="size-4.5">
    <path fill="#F25022" d="M0 0h10v10H0z" /><path fill="#7FBA00" d="M11 0h10v10H11z" />
    <path fill="#00A4EF" d="M0 11h10v10H0z" /><path fill="#FFB900" d="M11 11h10v10H11z" />
  </svg>
)

const Problem = ({ title, children }) => (
  <Alert variant="destructive"><AlertCircleIcon /><AlertTitle>{title}</AlertTitle>{children ? <AlertDescription>{children}</AlertDescription> : null}</Alert>
)

/* Into the company that invited, or whose own sign-in page this is. */
const HOME = { screen: "home", co: COMPANIES[0].id, page: null }

function Providers({ next }) {
  const { send, t } = useMock()
  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline" className={BIG} onClick={() => send(next)}><Google />{t("Continue with Google", "Tiếp tục với Google")}</Button>
      <Button variant="outline" className={BIG} onClick={() => send(next)}><Microsoft />{t("Continue with Microsoft", "Tiếp tục với Microsoft")}</Button>
    </div>
  )
}

function Control({ f, ...props }) {
  const { t } = useMock()
  if (f.type !== "password") return <Input type={f.type ?? "text"} {...props} />
  return <PasswordInput showLabel={t("Show password", "Hiện mật khẩu")} hideLabel={t("Hide password", "Ẩn mật khẩu")} {...props} />
}

/* One form: checks what is empty, shows the message at the field, and goes on. It never submits:
   the sandbox this page runs in may block that. */
function Form({ fields, submit, onDone, children }) {
  const { t } = useMock()
  const [bad, setBad] = React.useState({})
  const form = React.useRef(null)
  const check = () => {
    const data = new FormData(form.current)
    const wrong = {}
    for (const f of fields) {
      const v = String(data.get(f.id) ?? "").trim()
      if (f.optional || f.readOnly) continue
      if (!v) wrong[f.id] = t("Please fill this in.", "Hãy điền ô này.")
      else if (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v)) wrong[f.id] = t("This address is not complete.", "Địa chỉ email chưa đầy đủ.")
    }
    setBad(wrong)
    const first = Object.keys(wrong)[0]
    if (first) form.current.elements[first].focus()
    else onDone(Object.fromEntries(data))
  }
  return (
    <form ref={form} noValidate onKeyDown={(e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); check() } }}>
      <FieldGroup className="gap-4">
        {fields.map((f) => (
          <Field key={f.id} data-invalid={bad[f.id] ? true : undefined}>
            <FieldLabel htmlFor={f.id}>{f.label}</FieldLabel>
            <Control f={f} id={f.id} name={f.id} autoComplete={f.auto} defaultValue={f.value} readOnly={f.readOnly} placeholder={f.hint}
              className="h-11 md:h-10" aria-invalid={bad[f.id] ? true : undefined} aria-describedby={bad[f.id] ? `${f.id}-error` : undefined} />
            {bad[f.id] ? <FieldError id={`${f.id}-error`}>{bad[f.id]}</FieldError> : f.help ? <FieldDescription>{f.help}</FieldDescription> : null}
          </Field>
        ))}
        {children}
        <Button type="button" className={BIG} onClick={check}>{submit}</Button>
      </FieldGroup>
    </form>
  )
}

/* Six digits, six sides: each digit draws one side of the logo's hexagon. */
const SIDES = ["M35 5H75", "M75 5L95 40", "M95 40L75 75", "M75 75H35", "M35 75L15 40", "M15 40L35 5"]
function HexCode({ count, wrong }) {
  const full = count === 6
  return (
    <svg viewBox="8 -2 94 84" aria-hidden="true" className="h-24 self-start" fill="none" strokeLinecap="round" strokeWidth="7">
      {SIDES.map((d) => <path key={d} d={d} className={wrong ? "stroke-destructive/40" : "stroke-border"} />)}
      {SIDES.map((d, i) => (
        <path key={d} d={d} pathLength="1" strokeDasharray="1.2" strokeDashoffset={i < count ? 0 : 1.2} opacity={i < count ? 1 : 0} className="stroke-primary transition-[stroke-dashoffset] duration-200 motion-reduce:transition-none" />
      ))}
      <path d={wrong ? "M46 31L64 49M64 31L46 49" : "M42 41L51 50L69 31"} opacity={full || wrong ? 1 : 0} className={`transition-opacity duration-200 ${wrong ? "stroke-destructive" : "stroke-primary"}`} />
    </svg>
  )
}

const useGo = () => { const { send } = useMock(); return (screen, more) => send({ screen, ...more }) }

function SignIn({ error }) {
  const { s, t } = useMock()
  const go = useGo()
  return {
    title: t("Sign in", "Đăng nhập"),
    description: t("to your company's workspace", "vào không gian làm việc của công ty"),
    notice: error ? <Problem title={t("Google did not sign you in", "Chưa đăng nhập được bằng Google")}>{t("Try again, or use a code by email.", "Hãy thử lại hoặc nhận mã qua email.")}</Problem> : null,
    body: (
      <>
        <Providers next={{ screen: "choose" }} />
        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">{t("or with a code by email", "hoặc nhận mã qua email")}</FieldSeparator>
        <Form fields={[{ id: "email", type: "email", label: "Email", auto: "email", value: s.email, hint: t("name@company.com", "ten@congty.com") }]}
          submit={t("Send me a code", "Gửi mã cho tôi")} onDone={(d) => go("code", { email: d.email, after: "choose" })} />
        <p className="text-muted-foreground text-center text-sm">
          {t("New here?", "Chưa có tài khoản?")} <Button variant="link" className={LINK} onClick={() => go("newco")}>{t("Register your company", "Đăng ký công ty")}</Button>
        </p>
      </>
    ),
  }
}

function Code({ error, locked }) {
  const { s, t } = useMock()
  const go = useGo()
  const [code, setCode] = React.useState(locked ? "111111" : "")
  const [wrong, setWrong] = React.useState(!!error)
  const [sent, setSent] = React.useState(false)
  const timer = React.useRef(0)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  /* A wrong code empties the boxes; the message stays until the next digit. */
  const type = (v) => {
    clearTimeout(timer.current)
    const no = v === "111111"
    setCode(no ? "" : v)
    if (no) setWrong(true)
    else if (v) setWrong(false)
    if (v.length === 6 && !no) timer.current = setTimeout(() => (s.after === "home" ? go("home", HOME) : go("choose")), 350)
  }
  return {
    title: t("Enter the code", "Nhập mã"),
    description: <>{t("We sent 6 digits to", "Chúng tôi đã gửi 6 chữ số đến")} <span className="text-foreground block font-medium wrap-anywhere">{s.email || USER.email}</span></>,
    notice: locked ? <Problem title={t("Too many tries", "Bạn đã thử quá nhiều lần")}>{t("Wait 10 minutes, then ask for a new code.", "Hãy đợi 10 phút rồi yêu cầu mã mới.")}</Problem>
      : wrong ? <Problem title={t("This code is not right", "Mã không đúng")}>{t("Check the newest email from us and type it again.", "Hãy xem email mới nhất của chúng tôi và nhập lại.")}</Problem> : null,
    body: (
      <>
        <HexCode count={code.length} wrong={wrong || locked} />
        <InputOTP maxLength={6} value={code} onChange={type} disabled={locked} inputMode="numeric" autoComplete="one-time-code" pattern="^[0-9]+$"
          aria-label={t("Code, 6 digits", "Mã 6 chữ số")} aria-invalid={wrong || undefined} containerClassName="">
          <InputOTPGroup>{[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} aria-invalid={wrong || undefined} className="size-11 text-lg" />)}</InputOTPGroup>
        </InputOTP>
        <p className="text-muted-foreground text-sm">{t("The code works for 10 minutes. Look in your spam folder too.", "Mã có hiệu lực trong 10 phút. Hãy xem cả thư mục thư rác.")}</p>
        <div className="flex flex-col gap-2">
          <Button variant="outline" className={BIG} disabled={locked || sent} onClick={() => { clearTimeout(timer.current); setSent(true); setCode(""); setWrong(false) }}>
            {sent ? <><CheckIcon />{t("New code sent", "Đã gửi mã mới")}</> : t("Send a new code", "Gửi mã mới")}
          </Button>
          <Button variant="ghost" className={BIG} onClick={() => go("signin")}>{t("Use another way", "Dùng cách khác")}</Button>
        </div>
      </>
    ),
  }
}

function Password({ error }) {
  const { s, t } = useMock()
  const go = useGo()
  return {
    title: t("Sign in", "Đăng nhập"),
    description: <>{t("to", "vào")} <span className="text-foreground font-medium">{COMPANIES[0].name}</span></>,
    notice: error ? <Problem title={t("Email or password is not right", "Email hoặc mật khẩu không đúng")}>{t("Try again, or use a code by email.", "Hãy thử lại hoặc nhận mã qua email.")}</Problem> : null,
    body: (
      <>
        <Providers next={HOME} />
        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">{t("or with your password", "hoặc dùng mật khẩu")}</FieldSeparator>
        <Form submit={t("Sign in", "Đăng nhập")} onDone={() => go("home", HOME)} fields={[
          { id: "email", type: "email", label: "Email", auto: "username", value: s.email },
          { id: "password", type: "password", label: t("Password", "Mật khẩu"), auto: "off" },
        ]} />
        <p className="text-center text-sm"><Button variant="link" className={LINK} onClick={() => go("code", { after: "home" })}>{t("No password? Get a code by email", "Không nhớ mật khẩu? Nhận mã qua email")}</Button></p>
      </>
    ),
  }
}

function Choose() {
  const { t } = useMock()
  const go = useGo()
  return {
    title: t("Choose a company", "Chọn công ty"),
    description: t("You can switch at any time in the menu.", "Bạn có thể chuyển bất cứ lúc nào trong menu."),
    body: (
      <>
        <ul className="flex flex-col gap-2">
          {COMPANIES.map((c) => (
            <li key={c.id}>
              <Button variant="outline" disabled={c.pending} className="h-auto min-h-16! w-full justify-start gap-3 px-3 text-left" onClick={() => go("home", { co: c.id, page: null })}>
                <CompanyLine company={c} />
                {c.pending ? <ClockIcon className="size-4" /> : <ChevronRightIcon className="size-4" />}
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="ghost" className={BIG} onClick={() => go("newco")}><PlusIcon />{t("Add a company", "Thêm công ty")}</Button>
      </>
    ),
  }
}

function NewCompany() {
  const { s, t } = useMock()
  const go = useGo()
  return {
    title: t("Register your company", "Đăng ký công ty"),
    description: t("We check each new company before it starts.", "Chúng tôi duyệt từng công ty mới trước khi bắt đầu."),
    body: (
      <>
        <Form submit={t("Send", "Gửi đăng ký")} onDone={(d) => go("pending", { email: d.email })} fields={[
          { id: "company", label: t("Company name", "Tên công ty"), auto: "organization", help: t("More sites can be added later.", "Có thể thêm các cơ sở sau.") },
          { id: "name", label: t("Your name", "Tên của bạn"), auto: "name", value: USER.name },
          { id: "email", type: "email", label: t("Work email", "Email công việc"), auto: "email", value: s.email },
          { id: "phone", type: "tel", label: t("Phone (optional)", "Điện thoại (không bắt buộc)"), auto: "tel", optional: true },
        ]}>
          <p className="text-muted-foreground text-sm">{t("By sending this you accept the terms and the privacy notice below.", "Khi gửi, bạn đồng ý với điều khoản và chính sách riêng tư bên dưới.")}</p>
        </Form>
        <p className="text-muted-foreground text-center text-sm">
          {t("Colleagues already here? Ask them for an invitation.", "Đồng nghiệp đã dùng? Hãy nhờ họ gửi lời mời.")}{" "}
          <Button variant="link" className={LINK} onClick={() => go("signin")}>{t("Sign in", "Đăng nhập")}</Button>
        </p>
      </>
    ),
  }
}

function Pending() {
  const { s, t } = useMock()
  const go = useGo()
  const steps = [
    { title: t("Registration received", "Đã nhận đăng ký") },
    { title: t("We check your company", "Chúng tôi duyệt công ty"), state: "now" },
    { title: t("You start and invite colleagues", "Bạn bắt đầu và mời đồng nghiệp"), state: "next" },
  ]
  return {
    title: t("Waiting for approval", "Đang chờ duyệt"),
    description: <>{t("We will write to", "Chúng tôi sẽ gửi email đến")} <span className="text-foreground block font-medium wrap-anywhere">{s.email || USER.email}</span> {t("when you can start.", "khi bạn có thể bắt đầu.")}</>,
    body: (
      <>
        <Timeline items={steps} />
        <Button variant="outline" className={BIG} onClick={() => go("signin")}>{t("Sign out", "Đăng xuất")}</Button>
      </>
    ),
  }
}

function Invite({ expired }) {
  const { t } = useMock()
  const go = useGo()
  const who = "Trần Quốc Bảo"
  if (expired) {
    return {
      title: t("This invitation has expired", "Lời mời đã hết hạn"),
      description: t(`Ask ${who} for a new one.`, `Hãy nhờ ${who} gửi lời mời mới.`),
      body: <Button variant="outline" className={BIG} onClick={() => go("signin")}>{t("Go to sign-in", "Đến trang đăng nhập")}</Button>,
    }
  }
  return {
    title: t("Join your company", "Tham gia công ty"),
    description: t(`${who} has invited you.`, `${who} đã mời bạn.`),
    body: (
      <>
        <div className="bg-muted flex items-center gap-3 rounded-lg p-3">
          <Initials >{COMPANIES[0].short}</Initials>
          <span className="grid min-w-0 text-sm leading-snug">
            <span className="truncate font-medium">{COMPANIES[0].name}</span>
            <span className="text-muted-foreground truncate text-xs">{t("As a member, at Factory 2", "Là thành viên, tại Nhà máy 2")}</span>
          </span>
        </div>
        <Providers next={HOME} />
        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">{t("or with a code by email", "hoặc nhận mã qua email")}</FieldSeparator>
        <Form submit={t("Send me a code", "Gửi mã cho tôi")} onDone={() => go("code", { email: USER.email, after: "home" })}
          fields={[{ id: "email", type: "email", label: "Email", value: USER.email, readOnly: true, help: t("The invitation is for this address only.", "Lời mời chỉ dành cho địa chỉ này.") }]} />
      </>
    ),
  }
}

function NoCompany() {
  const { s, t } = useMock()
  const go = useGo()
  return {
    title: t("No company yet", "Chưa có công ty"),
    description: <><span className="text-foreground block font-medium wrap-anywhere">{s.email || USER.email}</span> {t("is not a member of any company here.", "chưa thuộc công ty nào ở đây.")}</>,
    body: (
      <>
        <Alert><MailIcon /><AlertTitle>{t("Does your company use this app?", "Công ty bạn đang dùng ứng dụng này?")}</AlertTitle><AlertDescription>{t("Ask your administrator to invite this address.", "Hãy nhờ quản trị viên mời địa chỉ email này.")}</AlertDescription></Alert>
        <Button className={BIG} onClick={() => go("newco")}>{t("Register your company", "Đăng ký công ty")}</Button>
        <Button variant="ghost" className={BIG} onClick={() => go("signin")}>{t("Use another address", "Dùng địa chỉ khác")}</Button>
      </>
    ),
  }
}

/* Each page returns { title, description, notice, body }; it runs as a component so it may hold state. */
const PAGES = {
  signin: [SignIn], "err-provider": [SignIn, { error: true }],
  code: [Code], "err-code": [Code, { error: true }], "err-many": [Code, { locked: true }],
  password: [Password], "err-password": [Password, { error: true }],
  choose: [Choose], newco: [NewCompany], pending: [Pending],
  invite: [Invite], "err-invite": [Invite, { expired: true }], "err-nocompany": [NoCompany],
}
export const isAuth = (screen) => screen in PAGES

/* The brand side: what the app does in one sentence, over a board of its own work. */
function Aside() {
  const { s, x } = useMock()
  /* On a phone the whole picture belongs to the first page; after it the form comes first. */
  const later = s.screen === "signin" ? "" : "max-lg:hidden"
  const app = APPS[s.app]
  const cells = cellsOf(app, "minh", x)
  return (
    <div className="flex h-full flex-col justify-between gap-5 p-5 lg:gap-10 lg:p-12">
      <Brand name={app.name} className="[&_.lw-site-brand-name]:text-lg! lg:[&_.lw-site-brand-name]:text-xl!" />
      <h2 className={`headline max-w-[18ch] text-2xl leading-[1.15] lg:order-last lg:text-5xl ${later}`}>{x(app.line)}</h2>
      <HexBoard key={s.app} cells={cells} rows={3} label={x(app.board.title)} className={`lg:hidden ${later}`} />
      <HexBoard key={`${s.app}-wide`} cells={cells} rows={cells.length < 20 ? 3 : 5} scale={1.5} label={x(app.board.title)} className="max-lg:hidden" />
    </div>
  )
}

function Page({ of: use, args }) {
  const { t } = useMock()
  const { title, description, notice, body } = use(args ?? {})
  const foot = "hover:text-foreground inline-flex min-h-11 items-center underline-offset-4 hover:underline"
  return (
    <main>
      <LoginCard
        aside={<Aside />} corner={<><Theme /><Language /></>} title={<h1 className="headline">{title}</h1>} description={description} notice={notice}
        footer={<>
          <a className={foot} href="#privacy">{t("Privacy", "Quyền riêng tư")}</a>
          <a className={foot} href="#terms">{t("Terms", "Điều khoản")}</a>
          <a className={foot} href="#contact">{t("Contact", "Liên hệ")}</a>
        </>}
      >
        {body}
      </LoginCard>
    </main>
  )
}

export function Auth() {
  const { s } = useMock()
  const [use, args] = PAGES[s.screen]
  return <Page key={`${s.screen}/${s.n}`} of={use} args={args} />
}
