"use client"

import * as React from "react"
import { CheckIcon, SendIcon, Trash2Icon, Undo2Icon, UserPlusIcon, XIcon } from "lucide-react"

import { useAnswer, type Answer } from "./use-answer"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/* A server has nothing to lay out, and React 18 warns about a layout effect there. */
const useLayoutEffect = typeof document === "undefined" ? React.useEffect : React.useLayoutEffect

/* An address too long for its line breaks after the "@" first. */
const address = (email: string) => { const [name, ...host] = email.split("@"); return host.length ? <>{name}@<wbr />{host.join("@")}</> : email }
/* From md up the status stands in the middle of the lines beside it. */
const SPAN = ["", "", "md:row-end-3", "md:row-end-4"]
const TONES = {
  success: "bg-success-soft text-success-soft-foreground",
  info: "bg-info-soft text-info-soft-foreground",
  warning: "bg-warning-soft text-warning-soft-foreground",
  destructive: "bg-destructive-soft text-destructive-soft-foreground",
}

type Person = {
  id: string
  email: string
  /** Not known before an invitation is accepted. */
  name?: string
  initials?: string
  /** The `id` of a role. */
  role: string
  /** Invited, not here yet. */
  waiting?: boolean
  /** How the invitation stands, in place of "Invited": "Expired". With `ended` it no longer works, and looks calm. */
  state?: string
  ended?: boolean
  /** How this person stands, in the app's words, in place of `state`: "Not invited", "Deactivated". Calm without a tone. */
  status?: { label: string; tone?: keyof typeof TONES }
  /** On the list and never invited: an invitation to this address is let through. */
  invitable?: boolean
  /** A second line under the address: until when the invitation is good, or that this person gets the bills. */
  detail?: React.ReactNode
  /** The person who looks at the page: their own row has nothing to press but what `rowActions` gives it. */
  you?: boolean
}
/* `may`: what the role is for, in one sentence, under the choice in the invitation. */
type PersonRole = { id: string; label: string; may?: string }

const TEXT = {
  count: (n: number) => (n === 1 ? "1 person" : `${n} people`),
  invite: "Invite",
  inviteTitle: "Invite a person",
  email: "Email",
  placeholder: "name@company.com",
  role: "Role",
  roleOf: (name: string) => `Role of ${name}`,
  send: "Send invitation",
  cancel: "Cancel",
  close: "Close",
  invited: "Invited",
  resend: "Send again",
  withdraw: "Withdraw",
  remove: "Remove",
  /* The questions, and what follows from a yes. The app knows best what its removal does. */
  removeTitle: (person: Person) => `Remove ${person.name ?? person.email}?`,
  removeText: (_person: Person): string => "This person loses access at once.",
  roleTitle: (person: Person) => `Change the role of ${person.name ?? person.email}?`,
  roleText: (_person: Person, role: PersonRole) => (role.may ? `${role.label}: ${role.may}` : `New role: ${role.label}.`),
  changeRole: "Change role",
  you: "you",
  incomplete: "This address is not complete.",
  here: "This person is already here.",
  failed: "That did not work. Please try again.",
}
type PeopleTexts = typeof TEXT

/* A role that is not in `roles`, an old one or the owner's, is shown as it is and can't be chosen. */
function RoleSelect({ roles, value, ...props }: Omit<React.ComponentProps<typeof NativeSelect>, "value"> & { roles: PersonRole[]; value: string }) {
  return (
    <NativeSelect value={value} className="max-w-full [&>select]:text-ellipsis" {...props}>
      {roles.some((r) => r.id === value) ? null : <NativeSelectOption value={value} disabled>{value}</NativeSelectOption>}
      {roles.map(({ id, label }) => <NativeSelectOption key={id} value={id}>{label}</NativeSelectOption>)}
    </NativeSelect>
  )
}

function Invite({ people, roles, defaultRole, onInvite, t }: Pick<PeopleListProps, "people" | "roles" | "defaultRole"> & Required<Pick<PeopleListProps, "onInvite">> & { t: PeopleTexts }) {
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  /* Where the focus goes back to: under React 18 the stock Button takes no ref, so Radix does not know its trigger. */
  const from = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState<string | undefined>()
  /* What is wrong with the address, found here. An object, so the same twice moves the focus twice. */
  const [wrong, setWrong] = React.useState<{ text: string } | null>(null)
  const { busy, refused, setRefused, ask } = useAnswer(t.failed)
  React.useEffect(() => { if (wrong) form.current?.querySelector("input")?.focus() }, [wrong])
  const role = roles.find((r) => r.id === picked) ?? roles.find((r) => r.id === defaultRole) ?? roles.at(-1)
  /* While it is sent the dialog stays: its answer must be seen. */
  const show = (to: boolean) => {
    if (busy) return
    setOpen(to)
    setPicked(undefined)
    setWrong(null)
    setRefused(null)
  }
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy || !role) return
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim().toLowerCase()
    setRefused(null)
    if (!/^\S+@\S+\.\S+$/.test(email)) return setWrong({ text: t.incomplete })
    if (people.some((p) => !p.waiting && !p.invitable && p.email.toLowerCase() === email)) return setWrong({ text: t.here })
    setWrong(null)
    void ask(() => onInvite({ email, role: role.id }), () => setOpen(false))
  }
  return (
    <Dialog open={open} onOpenChange={show}>
      <div ref={from}><DialogTrigger asChild><Button className="h-10 px-4"><UserPlusIcon data-icon="inline-start" aria-hidden="true" />{t.invite}</Button></DialogTrigger></div>
      <DialogContent aria-describedby={undefined} showCloseButton={false} onCloseAutoFocus={(e) => { e.preventDefault(); from.current?.querySelector("button")?.focus() }}>
        <DialogHeader><DialogTitle>{t.inviteTitle}</DialogTitle></DialogHeader>
        <form ref={form} method="post" noValidate onSubmit={send} className="grid gap-4">
          <FieldGroup className="gap-4">
            <Field data-invalid={wrong ? true : undefined}>
              <FieldLabel htmlFor={`${id}-email`}>{t.email}</FieldLabel>
              <Input id={`${id}-email`} name="email" type="email" autoComplete="off" className="h-11 md:h-10" placeholder={t.placeholder} aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? `${id}-error` : undefined} />
              {wrong ? <FieldError id={`${id}-error`}>{wrong.text}</FieldError> : null}
            </Field>
            {role ? (
              <Field>
                <FieldLabel htmlFor={`${id}-role`}>{t.role}</FieldLabel>
                <RoleSelect roles={roles} id={`${id}-role`} className="w-full" value={role.id} onChange={(e) => setPicked(e.target.value)} aria-describedby={role.may ? `${id}-may` : undefined} />
                {role.may ? <FieldDescription id={`${id}-may`}>{role.may}</FieldDescription> : null}
              </Field>
            ) : null}
          </FieldGroup>
          {refused ? <p role="alert" className="text-destructive text-sm">{refused.text}</p> : null}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline" aria-disabled={busy || undefined} className="aria-disabled:opacity-50">{t.cancel}</Button></DialogClose>
            <Button type="submit" aria-disabled={busy || !role || undefined} className="aria-disabled:opacity-50">{busy ? <Spinner data-icon="inline-start" aria-hidden="true" /> : <SendIcon data-icon="inline-start" aria-hidden="true" />}{t.send}</Button>
          </DialogFooter>
        </form>
        {/* The stock one, with a name in the app's language. */}
        <DialogClose asChild><Button type="button" variant="ghost" size="icon-sm" className="absolute top-2 right-2" aria-label={t.close}><XIcon aria-hidden="true" /></Button></DialogClose>
      </DialogContent>
    </Dialog>
  )
}

type Question = { person: Person; /** The new role, itself and not its id: it may leave `roles` while the question stands. Without it the question is the removal. */ role?: PersonRole; /** What was pressed: the focus goes back to it. */ from: HTMLElement }

function PersonRow({ person: p, roles, onResend, onWithdraw, removable, rowActions, onAsk, list, t }: Pick<PeopleListProps, "roles" | "onResend" | "onWithdraw" | "rowActions"> & { person: Person; removable: boolean; onAsk: (question: Question) => void; list: React.RefObject<HTMLDivElement | null>; t: PeopleTexts }) {
  const { busy, refused, ask } = useAnswer(t.failed)
  const row = React.useRef<HTMLDivElement>(null)
  /* A row that leaves with the focus hands it to the list, so the next Tab goes on from here. */
  useLayoutEffect(() => {
    const el = row.current
    /* `list` is read as the row leaves: it is still empty when the first rows arrive. */
    return () => { if (el?.contains(document.activeElement)) list.current?.focus({ preventScroll: true }) }
  }, [list])
  const role = roles.find((r) => r.id === p.role)?.label ?? p.role
  /* The role stands at the right already, except on an invitation. */
  const under = p.name ? address(p.email) : p.waiting ? role : null
  const status = p.status ?? (p.waiting ? { label: p.state ?? t.invited, tone: p.ended ? undefined : ("warning" as const) } : null)
  const press = { type: "button", variant: "ghost", size: "sm", "aria-disabled": busy || undefined } as const
  const lines = 1 + Number(Boolean(under)) + Number(p.detail != null)
  const button = "aria-disabled:opacity-50 max-md:min-h-11"
  return (
    <div ref={row} role="listitem">
      <Item className="px-0">
        <ItemMedia><Avatar className="size-10"><AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{p.initials ?? p.name?.charAt(0) ?? "@"}</AvatarFallback></Avatar></ItemMedia>
        {/* The status stands beside the name; on a phone the lines under it have the whole width. */}
        <ItemContent className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)_auto]", rowActions && (status ? "md:min-w-64" : "md:min-w-40"))}>
          <ItemTitle className="max-w-full line-clamp-none text-base"><span className="line-clamp-3 wrap-anywhere">{p.name ?? address(p.email)}</span></ItemTitle>
          {under ? <ItemDescription className="col-start-1 wrap-anywhere max-md:col-end-3">{under}</ItemDescription> : null}
          {p.detail != null ? <div className="text-muted-foreground col-start-1 text-sm wrap-anywhere max-md:col-end-3">{p.detail}</div> : null}
          {status ? <Badge variant={status.tone ? "default" : "outline"} className={cn("col-start-2 row-start-1 ml-3 self-center", SPAN[lines], status.tone && TONES[status.tone])}>{status.label}</Badge> : null}
        </ItemContent>
        <ItemActions className="flex-wrap max-md:basis-full max-md:justify-end">
          {rowActions?.(p)}
          {p.waiting ? (
            /* One group: on a narrow phone the two go to the next line together, "Withdraw" never alone. */
            <div className="flex flex-wrap items-center justify-end gap-2">
              {onResend ? <Button {...press} className={button} onClick={() => void ask(() => onResend(p))}><SendIcon data-icon="inline-start" aria-hidden="true" />{t.resend}</Button> : null}
              <Button {...press} className={button} onClick={() => void ask(() => onWithdraw(p))}><Undo2Icon data-icon="inline-start" aria-hidden="true" />{t.withdraw}</Button>
            </div>
          ) : p.you ? <span className="text-muted-foreground text-sm max-md:order-first max-md:mr-auto max-md:pl-12.5 first-letter:uppercase">{t.you}, {role}</span> : (
            <>
              <RoleSelect roles={roles} size="sm" value={p.role} aria-label={t.roleOf(p.name ?? p.email)} onChange={(e) => { const to = roles.find((r) => r.id === e.target.value); if (to) onAsk({ person: p, role: to, from: e.currentTarget }) }} />
              {removable ? <Button {...press} className={cn(button, "text-destructive")} onClick={(e) => onAsk({ person: p, from: e.currentTarget })}><Trash2Icon data-icon="inline-start" aria-hidden="true" />{t.remove}</Button> : null}
            </>
          )}
        </ItemActions>
        {refused ? <p role="alert" className="text-destructive basis-full pl-12.5 text-sm">{refused.text}</p> : null}
      </Item>
    </div>
  )
}

/* The question before a removal or a new role. With three roles or more the role can still be changed in it: on
   some systems an arrow key picks the next role in the closed field, and the question comes at the first one. */
function Ask({ question, onQuestion, onClosed, roles, onRoleChange, onRemove, list, t }: Pick<PeopleListProps, "roles" | "onRoleChange" | "onRemove"> & { question: Question; onQuestion: (question: Question) => void; onClosed: () => void; list: React.RefObject<HTMLDivElement | null>; t: PeopleTexts }) {
  const id = React.useId()
  const [open, setOpen] = React.useState(true)
  const { busy, refused, ask } = useAnswer(t.failed)
  const { person, role: next, from } = question
  const Icon = next ? CheckIcon : Trash2Icon
  return (
    <AlertDialog open={open} onOpenChange={(to) => { if (!busy) setOpen(to) }}>
      <AlertDialogContent onCloseAutoFocus={(e) => { e.preventDefault(); (from.isConnected ? from : list.current)?.focus(); onClosed() }}>
        <AlertDialogHeader>
          <AlertDialogTitle>{next ? t.roleTitle(person) : t.removeTitle(person)}</AlertDialogTitle>
          <AlertDialogDescription>{next ? t.roleText(person, next) : t.removeText(person)}</AlertDialogDescription>
        </AlertDialogHeader>
        {next && roles.length > 2 ? (
          <Field>
            <FieldLabel htmlFor={`${id}-role`}>{t.role}</FieldLabel>
            <RoleSelect roles={roles} id={`${id}-role`} className="w-full" value={next.id} onChange={(e) => { const to = roles.find((r) => r.id === e.target.value); if (to && !busy) onQuestion({ ...question, role: to }) }} />
          </Field>
        ) : null}
        {refused ? <p role="alert" className="text-destructive text-sm">{refused.text}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel aria-disabled={busy || undefined} className="aria-disabled:opacity-50">{t.cancel}</AlertDialogCancel>
          <AlertDialogAction
            variant={next ? "default" : "destructive"} aria-disabled={busy || undefined} className="aria-disabled:opacity-50"
            onClick={(e) => { e.preventDefault(); void ask(() => (next ? onRoleChange(person, next.id) : onRemove?.(person)), () => setOpen(false)) }}
          >
            {busy ? <Spinner data-icon="inline-start" aria-hidden="true" /> : <Icon data-icon="inline-start" aria-hidden="true" />}{next ? t.changeRole : t.remove}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

type PeopleListProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  /** The page's <h1>. */
  title: React.ReactNode
  /** Who is here, then who is only invited. */
  people: Person[]
  roles: PersonRole[]
  /** The role an invitation starts with; the last of `roles` without it. */
  defaultRole?: string
  /** No "Invite" without it, for an app with a dialog of its own (in `actions`) or none. */
  onInvite?: (invitation: { email: string; role: string }) => Answer | Promise<Answer>
  onRoleChange: (person: Person, role: string) => Answer | Promise<Answer>
  /** Asks first; no button without it, for an app that deactivates people instead. */
  onRemove?: (person: Person) => Answer | Promise<Answer>
  onWithdraw: (person: Person) => Answer | Promise<Answer>
  /** Sends an invitation again; no button without it. */
  onResend?: (person: Person) => Answer | Promise<Answer>
  /** The app's own buttons in a row, before the block's: "Edit", "Deactivate". Called for every person, also `you`. */
  rowActions?: (person: Person) => React.ReactNode
  /** Beside "Invite", before it: a search, "Invite several". */
  actions?: React.ReactNode
  /** In the card when `people` is empty, such as after a search: a compact `StateView`. */
  empty?: React.ReactNode
  texts?: Partial<PeopleTexts>
}

/* The page of who works in the company: invite someone, change a role or remove a person after a question,
   send an invitation again or withdraw it. The app does each request and has the new `people` in place before it answers; an answer in words is a no, shown where
   it was asked. The app also checks every request on its server: a missing button protects nothing. */
function PeopleList({ title, people, roles, defaultRole, onInvite, onRoleChange, onRemove, onWithdraw, onResend, rowActions, actions, empty, texts, className, ...props }: PeopleListProps) {
  const t = { ...TEXT, ...texts }
  const list = React.useRef<HTMLDivElement>(null)
  const [question, setQuestion] = React.useState<Question | null>(null)
  const invite = onInvite ? <Invite people={people} roles={roles} defaultRole={defaultRole} onInvite={onInvite} t={t} /> : null
  return (
    <div data-slot="people-list" className={cn("flex min-w-0 flex-col gap-4 md:gap-6", className)} {...props}>
      <div className={cn("flex items-center justify-between gap-4", actions != null && "flex-wrap")}>
        {title}
        <p className="text-muted-foreground whitespace-nowrap md:hidden">{t.count(people.length)}</p>
        {actions != null ? <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{actions}{invite}</div> : invite}
      </div>
      <Card>
        <CardContent>
          <div ref={list} tabIndex={-1} className="outline-none">
            {people.length ? (
              <ItemGroup className="item-rows">
                {people.map((p) => <PersonRow key={p.id} person={p} roles={roles} onResend={onResend} onWithdraw={onWithdraw} removable={onRemove != null} rowActions={rowActions} onAsk={setQuestion} list={list} t={t} />)}
              </ItemGroup>
            ) : empty}
          </div>
        </CardContent>
      </Card>
      {question ? <Ask question={question} onQuestion={setQuestion} onClosed={() => setQuestion(null)} roles={roles} onRoleChange={onRoleChange} onRemove={onRemove} list={list} t={t} /> : null}
    </div>
  )
}

export { PeopleList, type PeopleTexts, type Person, type PersonRole }
