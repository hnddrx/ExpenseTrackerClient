import InputAdornment from "@mui/material/InputAdornment";
import TextField, { type TextFieldProps } from "@mui/material/TextField";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues
} from "react-hook-form";

type MonetaryFieldProps<TFieldValues extends FieldValues> = Omit<
  TextFieldProps,
  "defaultValue" | "name" | "onChange" | "type" | "value"
> & {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  decimalScale?: number;
  allowNegative?: boolean;
  prefix?: ReactNode;
};

function normalizeInput(value: string, allowNegative: boolean, decimalScale: number) {
  const withoutSeparators = value.replace(/,/g, "");
  const isNegative = allowNegative && withoutSeparators.trimStart().startsWith("-");
  const unsigned = withoutSeparators.replace(/-/g, "").replace(/[^\d.]/g, "");
  const hasDecimalPoint = unsigned.includes(".");
  const [integerPart = "", ...decimalParts] = unsigned.split(".");
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, "");
  const normalizedDecimal = decimalParts.join("").slice(0, decimalScale);
  const integer = normalizedInteger || (hasDecimalPoint ? "0" : "");

  return `${isNegative ? "-" : ""}${integer}${
    hasDecimalPoint ? `.${normalizedDecimal}` : ""
  }`;
}

function formatLiveValue(value: string) {
  if (!value || value === "-") {
    return value;
  }

  const isNegative = value.startsWith("-");
  const unsigned = isNegative ? value.slice(1) : value;
  const [integerPart = "", decimalPart] = unsigned.split(".");
  const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return `${isNegative ? "-" : ""}${groupedInteger}${
    decimalPart !== undefined ? `.${decimalPart}` : ""
  }`;
}

function formatCommittedValue(value: unknown, decimalScale: number) {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const numericValue = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numericValue)) {
    return "";
  }

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalScale,
    maximumFractionDigits: decimalScale,
    useGrouping: true
  }).format(numericValue);
}

function countLogicalCharacters(value: string) {
  return (value.match(/[\d.-]/g) ?? []).length;
}

function findCaretPosition(value: string, logicalCharacterCount: number) {
  if (logicalCharacterCount <= 0) {
    return 0;
  }

  let seen = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (/[\d.-]/.test(value[index])) {
      seen += 1;
      if (seen >= logicalCharacterCount) {
        return index + 1;
      }
    }
  }

  return value.length;
}

export function MonetaryField<TFieldValues extends FieldValues>({
  name,
  control,
  decimalScale = 2,
  allowNegative = true,
  prefix,
  InputProps,
  inputProps,
  ...textFieldProps
}: MonetaryFieldProps<TFieldValues>) {
  const { field, fieldState } = useController({ name, control });
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isFocusedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState(() =>
    formatCommittedValue(field.value, decimalScale)
  );

  useEffect(() => {
    if (!isFocusedRef.current) {
      setDisplayValue(formatCommittedValue(field.value, decimalScale));
    }
  }, [decimalScale, field.value]);

  return (
    <TextField
      {...textFieldProps}
      name={field.name}
      value={displayValue}
      type="text"
      inputRef={(element) => {
        inputRef.current = element;
        field.ref(element);
      }}
      onFocus={(event) => {
        isFocusedRef.current = true;
        textFieldProps.onFocus?.(event);
      }}
      onChange={(event) => {
        const logicalCaretPosition = countLogicalCharacters(
          event.target.value.slice(0, event.target.selectionStart ?? event.target.value.length)
        );
        const normalized = normalizeInput(
          event.target.value,
          allowNegative,
          decimalScale
        );
        const formatted = formatLiveValue(normalized);
        setDisplayValue(formatted);

        const numericValue =
          normalized === "" || normalized === "-" || normalized === "." || normalized === "-."
            ? undefined
            : Number(normalized);
        field.onChange(Number.isFinite(numericValue) ? numericValue : undefined);

        requestAnimationFrame(() => {
          const nextCaretPosition = findCaretPosition(
            formatted,
            logicalCaretPosition
          );
          inputRef.current?.setSelectionRange(nextCaretPosition, nextCaretPosition);
        });
      }}
      onBlur={(event) => {
        isFocusedRef.current = false;
        const normalized = normalizeInput(displayValue, allowNegative, decimalScale);
        const numericValue =
          normalized === "" || normalized === "-" ? undefined : Number(normalized);

        setDisplayValue(formatCommittedValue(numericValue, decimalScale));
        field.onChange(Number.isFinite(numericValue) ? numericValue : undefined);
        field.onBlur();
        textFieldProps.onBlur?.(event);
      }}
      error={textFieldProps.error ?? Boolean(fieldState.error)}
      helperText={textFieldProps.helperText ?? fieldState.error?.message}
      inputProps={{
        ...inputProps,
        inputMode: "decimal"
      }}
      InputProps={{
        ...InputProps,
        startAdornment:
          prefix !== undefined ? (
            <InputAdornment position="start">{prefix}</InputAdornment>
          ) : (
            InputProps?.startAdornment
          )
      }}
    />
  );
}
