"use client"

import * as React from "react"

import { PasswordInput } from "./password-input"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/* Somewhere to go: a link with `href`, or a button with `onClick`. */
type SignInLink = { label: string; href?: string; onClick?: (event: React.MouseEvent) => void }
type SignInProvider = SignInLink & { /** The provider's own mark, an <img alt=""> or <svg>. */ icon?: React.ReactNode }
/* `form` holds every field by name, the app's own among them. */
type SignInValues = { identifier: string; password: string; form: FormData }

type SignInField = "email" | "username" | "password"
type SignInErrors = Partial<Record<SignInField, string>>

const TEXT = {
  or: "or",
  email: "Email",
  emailOrUsername: "Email or username",
  placeholder: "name@company.com",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  capsLock: "Caps Lock is on",
  signIn: "Sign in",
  sendCode: "Send me a code",
  busy: "One moment",
  missing: "Please fill this in.",
  incomplete: "This address is not complete.",
}

/* A long label breaks into lines; a button that can only grow wider would push the form off a phone. */
const BIG = "h-auto min-h-11 w-full py-1.5 text-base whitespace-normal md:text-sm"
/* The label is centred in the button; the marks stand in one column at the left. An empty part as wide as the mark
   balances it at the right, and gives way in a narrow button, so the label never runs under the mark. */
const PROVIDER = cn(BIG, "px-3 [&>:is(img,svg)]:size-5 [&>:is(img,svg)]:shrink-0 has-[>:is(img,svg)]:justify-between has-[>:is(img,svg)]:after:w-5")

/* A busy link keeps its address and stops the press instead: `busy` may be set in the very press that
   follows it, and the browser reads the address after that. */
function SignInAction({ action: { label, href, onClick }, icon, variant, className, disabled }: { action: SignInLink; icon?: React.ReactNode; variant: "outline" | "link"; className: string; disabled?: boolean }) {
  return href != null
    ? <a data-slot="button" href={href} aria-disabled={disabled || undefined} onClick={disabled ? (e: React.MouseEvent) => e.preventDefault() : onClick} className={cn(buttonVariants({ variant }), "aria-disabled:pointer-events-none aria-disabled:opacity-50", className)}>{icon}{label}</a>
    : <Button type="button" variant={variant} className={className} disabled={disabled} onClick={onClick}>{icon}{label}</Button>
}

/* The form inside a LoginCard: the providers, one field for who it is, a password if the app uses one,
   and the button. Without `password` the button asks for a code; the next step is a CodeInput.
   It checks that the fields are filled and an email is complete, then hands the values to `onSubmit`:
   the request, and where to go after it, are the app's. A refused sign-in is one message in the
   LoginCard's `notice`, and never says which of the two details was wrong; `errors` is for one of
   these two fields on its own. `children` are the app's own fields, each a stock Field with a `name` and
   its own message; the browser says what is wrong with one that is `required` or has a pattern. */
function SignInForm({
  providers = [], identifier = "email", password = false, defaultIdentifier, onSubmit, submitIcon, busy = false, errors, link, texts, children, className, ref, ...props
}: Omit<React.ComponentProps<"form">, "onSubmit"> & {
  providers?: SignInProvider[]
  /** What the first field takes; it is named "email" or "username". */
  identifier?: "email" | "email-or-username"
  /** Ask for a password; without it the button sends a code. */
  password?: boolean
  defaultIdentifier?: string
  onSubmit: (values: SignInValues) => void
  /** Before the button's label, such as <MailIcon /> or <LogInIcon />, where every action of the app has one. */
  submitIcon?: React.ReactNode
  /** While the app's request runs: the buttons and links wait. */
  busy?: boolean
  /** Messages for the fields of this form, by name: { email: "…" }. */
  errors?: SignInErrors
  /** One link under the button: get a code instead, forgot the password. */
  link?: SignInLink
  texts?: Partial<typeof TEXT>
}) {
  const t = { ...TEXT, ...texts }
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  /* React 18 types a ref as text, too. */
  React.useImperativeHandle(ref as React.Ref<HTMLFormElement>, () => form.current!)
  const [found, setFound] = React.useState<SignInErrors>({})
  const wrong: SignInErrors = Object.keys(found).length ? found : errors ?? {}
  const who = identifier === "email" ? "email" : "username"

  /* To the first field that is wrong: after a check here, and when the app's answer brings a message. */
  const toWrong = () => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  const told = busy ? "" : JSON.stringify(errors ?? {})
  React.useEffect(() => { if (Object.keys(found).length) toWrong() }, [found])
  React.useEffect(() => { if (told) toWrong() }, [told])

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    const name = String(data.get(who) ?? "").trim()
    const secret = String(data.get("password") ?? "")
    const now: SignInErrors = {}
    if (!name) now[who] = t.missing
    else if (identifier === "email" && !/^\S+@\S+\.\S+$/.test(name)) now[who] = t.incomplete
    if (password && !secret) now.password = t.missing
    setFound(now)
    if (Object.keys(now).length) return
    const ours = password ? [who, "password"] : [who]
    const own = [...e.currentTarget.elements].find((el) => "validity" in el && !ours.includes(el.getAttribute("name") ?? "") && !(el as HTMLInputElement).checkValidity())
    if (own) (own as HTMLInputElement).reportValidity()
    else onSubmit({ identifier: name, password: secret, form: data })
  }

  /* What a field and its message share. */
  const field = (name: SignInField) => ({
    id: `${id}-${name}`, name, className: "h-11 md:h-10",
    ...(wrong[name] ? { "aria-invalid": true, "aria-describedby": `${id}-${name}-error` } : null),
  })
  const row = (name: SignInField, label: string, control: React.ReactNode) => (
    <Field data-invalid={wrong[name] ? true : undefined}>
      <FieldLabel htmlFor={`${id}-${name}`}>{label}</FieldLabel>
      {control}
      {wrong[name] ? <FieldError id={`${id}-${name}-error`}>{wrong[name]}</FieldError> : null}
    </Field>
  )
  const asked = { ...field(who), defaultValue: defaultIdentifier }

  return (
    <div data-slot="sign-in-form" className={cn("flex flex-col gap-4", className)}>
      {providers.length ? (
        <>
          <div className="flex flex-col gap-2">
            {providers.map((p) => <SignInAction key={p.label} action={p} icon={p.icon} variant="outline" className={PROVIDER} disabled={busy} />)}
          </div>
          <FieldSeparator className="my-0 *:data-[slot=field-separator-content]:bg-background in-data-[slot=card]:*:data-[slot=field-separator-content]:bg-card">{t.or}</FieldSeparator>
        </>
      ) : null}
      {/* POST: sent before the script runs, the fields must not end up in the address. */}
      <form method="post" {...props} ref={form} noValidate onSubmit={send}>
        <FieldGroup className="gap-4">
          {identifier === "email"
            ? row(who, t.email, <Input type="email" autoComplete={password ? "username" : "email"} placeholder={t.placeholder} {...asked} />)
            /* The email keyboard, and nothing a phone would correct. */
            : row(who, t.emailOrUsername, <Input type="text" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" {...asked} />)}
          {password ? row("password", t.password, <PasswordInput showLabel={t.showPassword} hideLabel={t.hidePassword} capsLabel={t.capsLock} {...field("password")} />) : null}
          {children}
          <Button type="submit" className={BIG} disabled={busy}>{busy ? <Spinner aria-label={t.busy} /> : submitIcon}{password ? t.signIn : t.sendCode}</Button>
        </FieldGroup>
      </form>
      {link ? <p className="text-center text-sm"><SignInAction action={link} variant="link" className="h-auto min-h-6 p-0 whitespace-normal underline underline-offset-4" disabled={busy} /></p> : null}
    </div>
  )
}

export { SignInAction, SignInForm, type SignInLink, type SignInErrors, type SignInProvider, type SignInValues }
