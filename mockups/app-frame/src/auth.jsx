import * as React from "react"
import { AlertCircleIcon, CheckIcon } from "lucide-react"

import { CodeInput } from "@/blocks/code-input"
import { CompanyLabel } from "@/blocks/company-label"
import { HexBoard } from "@/blocks/hex-board"
import { LoginCard } from "@/blocks/login-card"
import { SignInForm } from "@/blocks/sign-in-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { APPS, cellsOf, COMPANY, USER } from "./data.js"
import { Brand, Language, Theme, useMock } from "./shared.jsx"

const BIG = "h-11 w-full text-base md:text-sm"
/* The label is centred in the button; the two icons stand in one column at the left. */
const PROVIDER = `${BIG} relative [&>svg]:absolute [&>svg]:left-3 [&>svg]:size-5`

const Google = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.2 3.5-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.7c1.8 0 3.3.6 4.6 1.8L20 3.1A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-5 6.7-5z" />
  </svg>
)
const Microsoft = () => (
  <svg viewBox="0 0 21 21" aria-hidden="true" className="size-5">
    <path fill="#F25022" d="M0 0h10v10H0z" /><path fill="#7FBA00" d="M11 0h10v10H11z" />
    <path fill="#00A4EF" d="M0 11h10v10H0z" /><path fill="#FFB900" d="M11 11h10v10H11z" />
  </svg>
)

const Problem = ({ title, children }) => (
  <Alert variant="destructive"><AlertCircleIcon /><AlertTitle>{title}</AlertTitle>{children ? <AlertDescription>{children}</AlertDescription> : null}</Alert>
)

/* Into the app: a person belongs to one company, so there is nothing to choose. */
const HOME = { screen: "home", page: null, company: null }

function Providers({ next }) {
  const { send, t } = useMock()
  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline" className={PROVIDER} onClick={() => send(next)}><Google />{t("Continue with Google", "Tiếp tục với Google")}</Button>
      <Button variant="outline" className={PROVIDER} onClick={() => send(next)}><Microsoft />{t("Continue with Microsoft", "Tiếp tục với Microsoft")}</Button>
    </div>
  )
}

/* The sign-in-form block, in the language of the mock-up. The sandbox this page runs in may block a
   form from being sent, so the press is handed on as the event the block listens for. */
function SignInBlock(props) {
  const { send, s, t } = useMock()
  const hand = (e, form) => { if (form) { e.preventDefault(); form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) } }
  return (
    <div
      onClickCapture={(e) => hand(e, e.target.closest('button[type="submit"]')?.form)}
      onKeyDownCapture={(e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") hand(e, e.target.form) }}
    >
      <SignInForm
        defaultIdentifier={s.email}
        providers={[
          { label: t("Continue with Google", "Tiếp tục với Google"), icon: <Google />, onClick: () => send(HOME) },
          { label: t("Continue with Microsoft", "Tiếp tục với Microsoft"), icon: <Microsoft />, onClick: () => send(HOME) },
        ]}
        texts={{
          or: t("or", "hoặc"), emailOrUsername: t("Email or username", "Email hoặc tên đăng nhập"), placeholder: t("name@company.com", "ten@congty.com"),
          password: t("Password", "Mật khẩu"), showPassword: t("Show password", "Hiện mật khẩu"), hidePassword: t("Hide password", "Ẩn mật khẩu"),
          signIn: t("Sign in", "Đăng nhập"), sendCode: t("Send me a code", "Gửi mã cho tôi"),
          missing: t("Please fill this in.", "Hãy điền ô này."), incomplete: t("This address is not complete.", "Địa chỉ email chưa đầy đủ."),
        }}
        {...props}
      />
    </div>
  )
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
            <FieldLabel htmlFor={f.id} className={f.alone ? "w-full! justify-center" : undefined}>{f.label}</FieldLabel>
            <Input type={f.type ?? "text"} id={f.id} name={f.id} autoComplete={f.auto} defaultValue={f.value} readOnly={f.readOnly} placeholder={f.hint}
              className={`h-11 md:h-10 ${f.alone ? "text-center" : ""}`} aria-invalid={bad[f.id] ? true : undefined} aria-describedby={bad[f.id] ? `${f.id}-error` : undefined} />
            {bad[f.id] ? <FieldError id={`${f.id}-error`} className={f.alone ? "text-center" : undefined}>{bad[f.id]}</FieldError> : null}
          </Field>
        ))}
        {children}
        <Button type="button" className={BIG} onClick={check}>{submit}</Button>
      </FieldGroup>
    </form>
  )
}

const useGo = () => { const { send } = useMock(); return (screen, more) => send({ screen, ...more }) }

function SignIn({ error }) {
  const { t } = useMock()
  const go = useGo()
  return {
    title: t("Sign in", "Đăng nhập"),
    notice: error ? <Problem title={t("Google did not sign you in", "Chưa đăng nhập được bằng Google")}>{t("Try again or use your email.", "Hãy thử lại hoặc dùng email.")}</Problem> : null,
    body: <SignInBlock onSubmit={({ identifier }) => go("code", { email: identifier })} />,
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
  /* One door: an address the app knows goes straight in, a new one is asked for its company. */
  const enter = () => (s.email && s.email !== USER.email ? go("newco") : go("home", HOME))
  /* A wrong code empties the boxes; the message stays until the next digit. */
  const type = (v) => {
    clearTimeout(timer.current)
    const no = v === "111111"
    setCode(no ? "" : v)
    if (no) setWrong(true)
    else if (v) setWrong(false)
    if (v.length === 6 && !no) timer.current = setTimeout(enter, 350)
  }
  return {
    title: t("Enter the code", "Nhập mã"),
    description: <>{t("Sent to", "Đã gửi đến")} <span className="text-foreground block font-medium wrap-anywhere">{s.email || USER.email}</span></>,
    notice: locked ? <Problem title={t("Too many tries", "Bạn đã thử quá nhiều lần")}>{t("Try again in 10 minutes.", "Hãy thử lại sau 10 phút.")}</Problem>
      : wrong ? <Problem title={t("This code is not right", "Mã không đúng")} /> : null,
    body: (
      <>
        <CodeInput value={code} onChange={type} invalid={wrong || locked} disabled={locked} label={t("Code, 6 digits", "Mã 6 chữ số")} />
        {locked ? null : <p className="text-muted-foreground text-center text-sm text-balance">{t("Works for 10 minutes.", "Có hiệu lực trong 10 phút.")}</p>}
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
  const { t } = useMock()
  const go = useGo()
  return {
    title: t("Sign in", "Đăng nhập"),
    notice: error ? <Problem title={t("These details are not right", "Thông tin đăng nhập không đúng")} /> : null,
    body: <SignInBlock identifier="email-or-username" password link={{ label: t("Get a code by email", "Nhận mã qua email"), onClick: () => go("code") }} onSubmit={() => go("home", HOME)} />,
  }
}

/* The only question for someone new. A person working alone gives their own name. */
function NewCompany() {
  const { s, t } = useMock()
  const go = useGo()
  return {
    title: t("One last step", "Bước cuối cùng"),
    description: s.email || USER.email,
    body: (
      <>
        <Form submit={t("Start", "Bắt đầu")} onDone={(d) => go("home", { ...HOME, company: d.company.trim(), name: null })}
          fields={[{ id: "company", label: t("Company name or your name", "Tên công ty hoặc tên của bạn"), auto: "organization", alone: true }]}>
          <p className="text-muted-foreground text-center text-sm text-balance">{t("By starting you accept the terms and privacy notice.", "Khi bắt đầu, bạn đồng ý với điều khoản và quyền riêng tư.")}</p>
        </Form>
        <p className="text-muted-foreground text-center text-sm text-balance">{t("Colleagues already here? Ask them to invite you.", "Đồng nghiệp đã dùng? Hãy nhờ họ mời bạn.")}</p>
        <Button variant="ghost" className={BIG} onClick={() => go("signin")}>{t("Use another address", "Dùng địa chỉ khác")}</Button>
      </>
    ),
  }
}

function Invite({ expired, member }) {
  const { s, t } = useMock()
  const go = useGo()
  const who = "Trần Quốc Bảo"
  if (expired) {
    return {
      title: t("This invitation has expired", "Lời mời đã hết hạn"),
      description: t(`Ask ${who} for a new one.`, `Hãy nhờ ${who} gửi lời mời mới.`),
      body: <Button variant="outline" className={BIG} onClick={() => go("signin")}>{t("Go to sign-in", "Đến trang đăng nhập")}</Button>,
    }
  }
  if (member) {
    const chat = s.app === "chat"
    return {
      title: t("You are already in a company", "Bạn đã thuộc một công ty"),
      description: <span className="wrap-anywhere">{USER.email}</span>,
      body: (
        <>
          <CompanyLabel company={{ name: "Xưởng Mẫu", short: "XM" }} className="bg-muted rounded-lg p-3" />
          <p className="text-center text-balance">{chat
            ? t(`Close that account first. Then you can join ${COMPANY.name}.`, `Hãy đóng tài khoản đó trước. Sau đó bạn có thể tham gia ${COMPANY.name}.`)
            : t(`To join ${COMPANY.name}, ask ${who} to invite another address.`, `Để tham gia ${COMPANY.name}, hãy nhờ ${who} mời địa chỉ khác.`)}</p>
          <Button variant="outline" className={BIG} onClick={() => go("settings", { company: "Xưởng Mẫu", name: null, page: null, invited: s.app === "chat" })}>{t("Go to my company", "Đến công ty của tôi")}</Button>
        </>
      ),
    }
  }
  return {
    title: t("Join your company", "Tham gia công ty"),
    description: t(`${who} has invited you.`, `${who} đã mời bạn.`),
    body: (
      <>
        <CompanyLabel company={{ ...COMPANY, detail: s.app === "chat" ? t("As an editor", "Vai trò biên tập") : t("As a member, at Factory 2", "Là thành viên, tại Nhà máy 2") }} className="bg-muted rounded-lg p-3" />
        <Providers next={HOME} />
        <FieldSeparator className="my-0 *:data-[slot=field-separator-content]:bg-background">{t("or", "hoặc")}</FieldSeparator>
        <Form submit={t("Send me a code", "Gửi mã cho tôi")} onDone={() => go("code", { email: USER.email })}
          fields={[{ id: "email", type: "email", label: "Email", value: USER.email, readOnly: true }]} />
      </>
    ),
  }
}

/* Each page returns { title, description, notice, body }; it runs as a component so it may hold state. */
const PAGES = {
  signin: [SignIn], "err-provider": [SignIn, { error: true }],
  code: [Code], "err-code": [Code, { error: true }], "err-many": [Code, { locked: true }],
  password: [Password], "err-password": [Password, { error: true }],
  newco: [NewCompany],
  invite: [Invite], "err-invite": [Invite, { expired: true }], "err-member": [Invite, { member: true }],
}
export const isAuth = (screen) => screen in PAGES

/* The brand side: what the app does in one sentence, over a board of its own work. */
function Aside() {
  const { s, x } = useMock()
  /* On a phone the whole picture belongs to the first page; after it the form comes first. */
  const later = s.screen === "signin" ? "" : "max-lg:hidden"
  const app = APPS[s.app]
  const cells = cellsOf(app, x)
  return (
    <div className="flex h-full flex-col justify-between gap-5 p-5 lg:gap-10 lg:p-12 lg:pt-8">
      <Brand name={app.name} className="[&_.lw-site-brand-name]:text-lg! lg:[&_.lw-site-brand-name]:text-xl!" />
      <h2 className={`headline mx-auto max-w-[18ch] text-center text-2xl leading-[1.15] lg:order-last lg:text-5xl ${later}`}>{x(app.line)}</h2>
      <HexBoard key={s.app} cells={cells} rows={3} label={x(app.board.title)} className={`lg:hidden [&>svg]:mx-auto ${later}`} />
      <HexBoard key={`${s.app}-wide`} cells={cells} rows={cells.length < 20 ? 3 : 5} scale={1.5} label={x(app.board.title)} className="max-lg:hidden [&>svg]:mx-auto" />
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
