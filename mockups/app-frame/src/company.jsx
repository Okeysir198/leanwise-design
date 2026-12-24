/* The company's own pages: who works in it, and what it is called. The same in every app; only the
   names of the roles differ. */
import * as React from "react"

import { CloseAccount, CompanySettings } from "@/blocks/company-settings"
import { PeopleList } from "@/blocks/people-list"

import { MEMBERS, ROLES, USER } from "./data.js"
import { companyOf, Handed, useMock } from "./shared.jsx"

export function People({ app }) {
  const { s, t, x } = useMock()
  const [people, setPeople] = React.useState(() => (s.company ? MEMBERS.slice(0, 1) : MEMBERS))
  const without = (all, email) => all.filter((p) => p.email !== email)
  const drop = (p) => setPeople((all) => without(all, p.email))
  return (
    <Handed>
      <PeopleList
        title={<h1 className="headline text-3xl max-md:sr-only">{t("People", "Người dùng")}</h1>}
        people={people.map((p) => ({ ...p, id: p.email, you: p.email === USER.email }))}
        roles={(ROLES[app.id] ?? ROLES.other).map(([id, label, may]) => ({ id, label: x(label), may: x(may) }))}
        onInvite={({ email, role }) => setPeople((all) => [...without(all, email), { email, role, waiting: true }])}
        onRoleChange={(who, role) => setPeople((all) => all.map((p) => (p.email === who.email ? { ...p, role } : p)))}
        onRemove={drop} onWithdraw={drop}
        texts={{
          count: (n) => t(n === 1 ? "1 person" : `${n} people`, `${n} người`),
          invite: t("Invite", "Mời"), inviteTitle: t("Invite a person", "Mời một người"), placeholder: t("name@company.com", "ten@congty.com"),
          role: t("Role", "Vai trò"), roleOf: (name) => t(`Role of ${name}`, `Vai trò của ${name}`), send: t("Send invitation", "Gửi lời mời"),
          cancel: t("Cancel", "Hủy"), invited: t("Invited", "Đã mời"), withdraw: t("Withdraw", "Thu hồi"), remove: t("Remove", "Xóa"), you: t("you", "bạn"), close: t("Close", "Đóng"),
          removeTitle: (p) => t(`Remove ${p.name}?`, `Xóa ${p.name}?`), removeText: () => t("This person loses access at once.", "Người này mất quyền truy cập ngay."),
          roleTitle: (p) => t(`Change the role of ${p.name}?`, `Đổi vai trò của ${p.name}?`), changeRole: t("Change role", "Đổi vai trò"),
          incomplete: t("This address is not complete.", "Địa chỉ email chưa đầy đủ."), here: t("This person is already here.", "Người này đã có trong công ty."),
        }}
      />
    </Handed>
  )
}

export function CompanyPage() {
  const { s, send, t } = useMock()
  const company = companyOf(s)
  /* Who came from an invitation goes back to it once their own account is closed. */
  const close = () => send({ screen: s.invited ? "invite" : "signin", page: null, company: null, name: null, invited: false })
  return (
    <Handed>
      <h1 className="headline text-3xl max-md:sr-only">{t("Settings", "Cài đặt")}</h1>
      <CompanySettings
        company={{ name: company.name, taxCode: s.company ? "" : "0312345678", customerNo: s.company ? undefined : "LW-00184" }}
        onSave={({ name }) => send({ name })}
        texts={{
          title: t("Company", "Công ty"), name: t("Name", "Tên công ty"), taxCode: t("Tax code (optional)", "Mã số thuế (không bắt buộc)"),
          customerNo: t("LeanWise customer number", "Mã khách hàng LeanWise"), save: t("Save", "Lưu"), saved: t("Saved", "Đã lưu"), missing: t("Please fill this in.", "Hãy điền ô này."),
        }}
      />
      <CloseAccount
        name={company.name} onClose={close}
        texts={{
          title: t("Close the account", "Đóng tài khoản"), description: t("Deletes all its data, for everyone in it.", "Xóa toàn bộ dữ liệu, với mọi người trong công ty."),
          close: t("Close account", "Đóng tài khoản"), question: (name) => t(`Close the account of ${name}?`, `Đóng tài khoản của ${name}?`),
          warning: t("Deletes all its data, for everyone in the company. This can't be undone.", "Xóa toàn bộ dữ liệu, với mọi người trong công ty. Không thể hoàn tác."), keep: t("Keep it", "Giữ lại"),
        }}
      />
    </Handed>
  )
}
