"use client"

import { Form, Formik } from "formik"
import * as Yup from "yup"
import { Icon } from "@/components/common/Icon"
import { Input } from "@/components/ui/input"

const searchSchema = Yup.object({
  query: Yup.string().trim().max(60, "Search is limited to 60 characters"),
})

type SearchFieldProps = {
  placeholder: string
  label: string
  onQueryChange: (query: string) => void
}

export function SearchField({ placeholder, label, onQueryChange }: SearchFieldProps) {
  return (
    <Formik
      initialValues={{ query: "" }}
      validationSchema={searchSchema}
      onSubmit={() => {}}
    >
      {({ values, errors, handleChange }) => (
        <Form role="search" className="relative w-full lg:w-80">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-light-on-surface-variant"
          />
          <Input
            type="search"
            name="query"
            placeholder={placeholder}
            aria-label={label}
            aria-invalid={Boolean(errors.query)}
            value={values.query}
            onChange={(event) => {
              handleChange(event)
              onQueryChange(event.target.value)
            }}
          />
          {errors.query ? (
            <p className="mt-1 pl-4 font-body text-body-sm text-light-error">
              {errors.query}
            </p>
          ) : null}
        </Form>
      )}
    </Formik>
  )
}
