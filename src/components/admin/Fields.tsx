/* Campos de formulário do painel (server-safe; useId evita ids duplicados). */
import { useId } from "react";

type Base = { label: string; name: string; hint?: string; className?: string };

export function TextField({
  label,
  name,
  hint,
  className,
  ...input
}: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f${useId()}`;
  return (
    <div className={`field ${className ?? ""}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && (
        <small id={`${id}-hint`} className="field__hint">
          {hint}
        </small>
      )}
    </div>
  );
}

export function TextArea({
  label,
  name,
  hint,
  className,
  ...input
}: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = `f${useId()}`;
  return (
    <div className={`field ${className ?? ""}`}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} name={name} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && (
        <small id={`${id}-hint`} className="field__hint">
          {hint}
        </small>
      )}
    </div>
  );
}

export function SelectField({
  label,
  name,
  hint,
  className,
  options,
  ...input
}: Base & { options: { value: string; label: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = `f${useId()}`;
  return (
    <div className={`field ${className ?? ""}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} {...input}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <small className="field__hint">{hint}</small>}
    </div>
  );
}

export function Checkbox({
  label,
  name,
  hint,
  defaultChecked,
}: Base & { defaultChecked?: boolean }) {
  const id = `f${useId()}`;
  return (
    <div className="check">
      <input type="checkbox" id={id} name={name} defaultChecked={defaultChecked} />
      <label htmlFor={id}>
        {label}
        {hint && <small className="field__hint">{hint}</small>}
      </label>
    </div>
  );
}

export function ImageField({
  label = "Imagem",
  currentUrl,
  allowRemove = true,
  hint = "JPG, PNG, WebP ou AVIF até 8 MB.",
  required,
}: {
  label?: string;
  currentUrl?: string | null;
  allowRemove?: boolean;
  hint?: string;
  required?: boolean;
}) {
  const id = `f${useId()}`;
  return (
    <div className="field field--image">
      <label htmlFor={id}>{label}</label>
      {currentUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={currentUrl} alt="Imagem atual" className="field__preview" />
      )}
      <input
        id={id}
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        required={required}
      />
      <small className="field__hint">{currentUrl ? "Envie outra para substituir. " : ""}{hint}</small>
      {currentUrl && allowRemove && <Checkbox name="remove_image" label="Remover imagem atual" />}
    </div>
  );
}
