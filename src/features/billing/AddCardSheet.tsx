"use client"

import { Form, Formik, type FormikErrors, type FormikTouched } from "formik"
import * as Yup from "yup"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { usePaymentsStore } from "@/stores/payments-store"

type CardValues = {
  holder: string
  number: string
  expiry: string
  cvc: string
  makeDefault: boolean
}

const initialValues: CardValues = {
  holder: "",
  number: "",
  expiry: "",
  cvc: "",
  makeDefault: false,
}

const cardSchema = Yup.object({
  holder: Yup.string().trim().min(2, "Enter the name on the card").required("Enter the name on the card"),
  number: Yup.string()
    .required("Enter the card number")
    .test("digits", "Card number must be 13 to 19 digits", (value) =>
      /^\d{13,19}$/.test((value ?? "").replace(/\s/g, ""))
    ),
  expiry: Yup.string()
    .required("Enter the expiry date")
    .matches(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use the format MM/YY")
    .test("future", "This card has expired", (value) => {
      if (!value || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return true
      const [month, year] = value.split("/").map(Number)
      const now = new Date()
      const expires = new Date(2000 + year, month, 1)
      return expires > now
    }),
  cvc: Yup.string()
    .required("Enter the security code")
    .matches(/^\d{3,4}$/, "Security code is 3 or 4 digits"),
})

function detectBrand(digits: string) {
  if (digits.startsWith("4")) return "Visa"
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard"
  return "Card"
}

function groupDigits(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 19)
  return digits.replace(/(.{4})/g, "$1 ").trim()
}

function formatExpiry(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-label text-label-md text-light-on-surface">
        {label}
      </label>
      {children}
      {error ? (
        <p className="font-body text-body-sm text-light-error">{error}</p>
      ) : null}
    </div>
  )
}

function fieldError(
  name: keyof CardValues,
  errors: FormikErrors<CardValues>,
  touched: FormikTouched<CardValues>
) {
  return touched[name] ? errors[name] : undefined
}

export function AddCardSheet() {
  const open = usePaymentsStore((state) => state.addSheetOpen)
  const setOpen = usePaymentsStore((state) => state.setAddSheetOpen)
  const addCard = usePaymentsStore((state) => state.addCard)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <Formik
          initialValues={initialValues}
          validationSchema={cardSchema}
          onSubmit={(values) => {
            const digits = values.number.replace(/\s/g, "")
            addCard({
              brand: detectBrand(digits),
              last4: digits.slice(-4),
              expiry: values.expiry,
              makeDefault: values.makeDefault,
            })
            setOpen(false)
          }}
        >
          {({ values, errors, touched, handleBlur, setFieldValue }) => (
            <Form className="flex flex-1 flex-col justify-between gap-gutter-lg" noValidate>
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm">
                  <div>
                    <SheetTitle>Add payment method</SheetTitle>
                    <SheetDescription>
                      Charged after your credit balance is used
                    </SheetDescription>
                  </div>
                  <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
                    <Icon name="close" className="text-[18px]" />
                  </SheetClose>
                </div>

                <Field id="holder" label="Name on card" error={fieldError("holder", errors, touched)}>
                  <Input
                    id="holder"
                    name="holder"
                    autoComplete="cc-name"
                    placeholder="Full name"
                    className="pl-4"
                    value={values.holder}
                    onChange={(event) => setFieldValue("holder", event.target.value)}
                    onBlur={handleBlur}
                  />
                </Field>

                <Field id="number" label="Card number" error={fieldError("number", errors, touched)}>
                  <Input
                    id="number"
                    name="number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="0000 0000 0000 0000"
                    className="pl-4 font-mono"
                    value={values.number}
                    onChange={(event) => setFieldValue("number", groupDigits(event.target.value))}
                    onBlur={handleBlur}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-gutter-md">
                  <Field id="expiry" label="Expiry" error={fieldError("expiry", errors, touched)}>
                    <Input
                      id="expiry"
                      name="expiry"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      className="pl-4 font-mono"
                      value={values.expiry}
                      onChange={(event) => setFieldValue("expiry", formatExpiry(event.target.value))}
                      onBlur={handleBlur}
                    />
                  </Field>
                  <Field id="cvc" label="Security code" error={fieldError("cvc", errors, touched)}>
                    <Input
                      id="cvc"
                      name="cvc"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="CVC"
                      className="pl-4 font-mono"
                      value={values.cvc}
                      onChange={(event) =>
                        setFieldValue("cvc", event.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      onBlur={handleBlur}
                    />
                  </Field>
                </div>

                <label className="flex cursor-pointer items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                  <input
                    type="checkbox"
                    name="makeDefault"
                    checked={values.makeDefault}
                    onChange={(event) => setFieldValue("makeDefault", event.target.checked)}
                    className="size-4 accent-light-primary"
                  />
                  Make this my default payment method
                </label>
              </div>

              <div className="flex items-center justify-end gap-gutter-sm border-t border-light-outline-variant/60 pt-gutter-md">
                <SheetClose render={<Button variant="secondary" />}>Cancel</SheetClose>
                <Button type="submit">Save card</Button>
              </div>
            </Form>
          )}
        </Formik>
      </SheetContent>
    </Sheet>
  )
}
