/* The company's own pages: who works in it, and what it is called. The same in every app; only the
   names of the roles differ. */
import * as React from "react"
import { SaveIcon, SendIcon, Trash2Icon, Undo2Icon, UserPlusIcon } from "lucide-react"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

import { MEMBERS, ROLES, USER } from "./data.js"
import { companyOf, useMock } from "./shared.jsx"

const rolesOf = (app) => ROLES[app.id] ?? ROLES.other

function RoleSelect({ app, ...props }) {
  const { x } = useMock()
  return (
    <NativeSelect {...props}>
      {rolesOf(app).map(([id, name]) => <NativeSelectOption key={id} value={id}>{x(name)}</NativeSelectOption>)}
    </NativeSelect>
  )
}

function InviteDialog({ app, people, onInvite }) {
  const { t, x } = useMock()
  const [open, setOpen] = React.useState(false)
  const [role, setRole] = React.useState("work")
  const [bad, setBad] = React.useState(null)
  const email = React.useRef(null)
  const send = () => {
    const to = email.current.value.trim()
    const same = (p) => !p.waiting && p.email.toLowerCase() === to.toLowerCase()
    const wrong = !/^\S+@\S+\.\S+$/.test(to) ? t("This address is not complete.", "Địa chỉ email chưa đầy đủ.")
      : people.some(same) ? t("This person is already here.", "Người này đã có trong công ty.") : null
    setBad(wrong)
    if (wrong) return email.current.focus()
    onInvite({ email: to.toLowerCase(), role })
    setOpen(false)
  }
  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); setBad(null); setRole("work") }}>
      <DialogTrigger asChild><Button className="h-10 px-4"><UserPlusIcon data-icon="inline-start" />{t("Invite", "Mời")}</Button></DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader><DialogTitle>{t("Invite a person", "Mời một người")}</DialogTitle></DialogHeader>
        <FieldGroup className="gap-4">
          <Field data-invalid={bad || undefined}>
            <FieldLabel htmlFor="invite-email">Email</FieldLabel>
            <Input id="invite-email" ref={email} type="email" autoComplete="off" className="h-11 md:h-10" placeholder={t("name@company.com", "ten@congty.com")} aria-invalid={bad || undefined} aria-describedby={bad ? "invite-error" : undefined} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send() } }} />
            {bad ? <FieldError id="invite-error">{bad}</FieldError> : null}
          </Field>
          <Field>
            <FieldLabel htmlFor="invite-role">{t("Role", "Vai trò")}</FieldLabel>
            <RoleSelect app={app} id="invite-role" className="w-full" value={role} onChange={(e) => setRole(e.target.value)} aria-describedby="invite-may" />
            <FieldDescription id="invite-may">{x(rolesOf(app).find(([id]) => id === role)[2])}</FieldDescription>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline">{t("Cancel", "Hủy")}</Button></DialogClose>
          <Button onClick={send}><SendIcon data-icon="inline-start" />{t("Send invitation", "Gửi lời mời")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* Members first, then who has not accepted yet. The person's own row has no control: the last admin
   can't step down. */
export function People({ app }) {
  const { s, t, x } = useMock()
  const [people, setPeople] = React.useState(() => (s.company ? MEMBERS.slice(0, 1) : MEMBERS))
  const drop = (email) => setPeople((all) => all.filter((p) => p.email !== email))
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="headline text-3xl max-md:sr-only">{t("People", "Người dùng")}</h1>
        <p className="text-muted-foreground md:hidden">{t(people.length === 1 ? "1 person" : `${people.length} people`, `${people.length} người`)}</p>
        <InviteDialog app={app} people={people} onInvite={(p) => setPeople((all) => [...all.filter((o) => o.email !== p.email), { ...p, waiting: true }])} />
      </div>
      <Card><CardContent>
        <ItemGroup className="item-rows">
          {people.map((p) => (
            <Item key={p.email} role="listitem" className="px-0">
              <ItemMedia><Avatar className="size-10"><AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{p.initials ?? "@"}</AvatarFallback></Avatar></ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle className="max-w-full text-base"><span className="truncate">{p.name ?? p.email}</span></ItemTitle>
                <ItemDescription className="truncate">{p.name ? p.email : x(rolesOf(app).find(([id]) => id === p.role)[1])}</ItemDescription>
              </ItemContent>
              {p.waiting ? <Badge className="bg-warning-soft text-warning-soft-foreground self-start md:self-center">{t("Invited", "Đã mời")}</Badge> : null}
              <ItemActions className="max-md:basis-full max-md:pl-14">
                {p.waiting ? (
                  <>
                    <Button variant="ghost" size="sm" className="max-md:ml-auto max-md:min-h-11" onClick={() => drop(p.email)}><Undo2Icon data-icon="inline-start" />{t("Withdraw", "Thu hồi")}</Button>
                  </>
                ) : p.email === USER.email ? <span className="text-muted-foreground text-sm">{x(rolesOf(app)[0][1])}, {t("you", "bạn")}</span> : (
                  <>
                    <RoleSelect app={app} size="sm" defaultValue={p.role} aria-label={t(`Role of ${p.name}`, `Vai trò của ${p.name}`)} />
                    <Button variant="ghost" size="sm" className="text-destructive max-md:ml-auto max-md:min-h-11" onClick={() => drop(p.email)}><Trash2Icon data-icon="inline-start" />{t("Remove", "Xóa")}</Button>
                  </>
                )}
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent></Card>
    </>
  )
}

/* Name, tax code and, once LeanWise has set it, the customer number. */
export function CompanyPage() {
  const { s, send, t } = useMock()
  const company = companyOf(s)
  const [saved, setSaved] = React.useState(null)
  const [empty, setEmpty] = React.useState(false)
  const field = React.useRef(null)
  const save = () => {
    const name = field.current.value.trim()
    setEmpty(!name)
    if (!name) return field.current.focus()
    send({ name })
    setSaved(true)
  }
  /* Who came from an invitation goes back to it once their own account is closed. */
  const close = () => send({ screen: s.invited ? "invite" : "signin", page: null, company: null, name: null, invited: false })
  const number = s.company ? null : "LW-00184"
  return (
    <>
      <h1 className="headline text-3xl max-md:sr-only">{t("Settings", "Cài đặt")}</h1>
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>{t("Company", "Công ty")}</CardTitle></CardHeader>
        <CardContent>
          <FieldGroup className="gap-5">
            <Field data-invalid={empty || undefined}><FieldLabel htmlFor="co-name">{t("Name", "Tên công ty")}</FieldLabel><Input id="co-name" ref={field} className="h-11 md:h-10" defaultValue={company.name} aria-invalid={empty || undefined} aria-describedby={empty ? "co-name-error" : undefined} onChange={() => { setSaved(false); setEmpty(false) }} />{empty ? <FieldError id="co-name-error">{t("Please fill this in.", "Hãy điền ô này.")}</FieldError> : null}</Field>
            <Field><FieldLabel htmlFor="co-tax">{t("Tax code (optional)", "Mã số thuế (không bắt buộc)")}</FieldLabel><Input id="co-tax" inputMode="numeric" className="h-11 md:h-10" defaultValue={s.company ? "" : "0312345678"} onChange={() => setSaved(false)} /></Field>
            {number ? <div className="flex items-center justify-between gap-4 border-t pt-5 text-sm"><span className="font-medium">{t("LeanWise customer number", "Mã khách hàng LeanWise")}</span><span className="tabular-nums">{number}</span></div> : null}
            <div className="flex items-center justify-end gap-3">
              <span role="status" className="text-success text-sm font-medium">{saved ? t("Saved", "Đã lưu") : null}</span>
              <Button className="h-10 px-4" disabled={saved !== false} onClick={save}><SaveIcon data-icon="inline-start" />{t("Save", "Lưu")}</Button>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>{t("Close the account", "Đóng tài khoản")}</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm">{t("Deletes all its data, for everyone in it.", "Xóa toàn bộ dữ liệu, với mọi người trong công ty.")}</p>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive" className="h-10 px-4"><Trash2Icon data-icon="inline-start" />{t("Close account", "Đóng tài khoản")}</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t(`Close the account of ${company.name}?`, `Đóng tài khoản của ${company.name}?`)}</AlertDialogTitle>
                <AlertDialogDescription>{t("Deletes all its data, for everyone in the company. This can't be undone.", "Xóa toàn bộ dữ liệu, với mọi người trong công ty. Không thể hoàn tác.")}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("Keep it", "Giữ lại")}</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={close}><Trash2Icon data-icon="inline-start" />{t("Close account", "Đóng tài khoản")}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </>
  )
}
