import { forwardRef, useId } from 'react';

const baseControl =
  'w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border bg-white text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 transition';

const stateClasses = (hasError) =>
  hasError
    ? 'border-danger focus:border-danger focus:ring-danger/20'
    : 'border-line focus:border-primary focus:ring-primary/20';

export const Input = forwardRef(
  (
    {
      label,
      error,
      helperText,
      leftIcon: LeftIcon,
      rightSlot,
      id: providedId,
      className = '',
      containerClassName = '',
      ...props
    },
    ref
  ) => {
    const autoId = useId();
    const id = providedId || autoId;
    const msgId = error ? `${id}-error` : helperText ? `${id}-help` : undefined;

    return (
      <div className={containerClassName}>
        {label && (
          <label htmlFor={id} className="block text-xs font-bold text-ink-secondary mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {LeftIcon && (
            <LeftIcon
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={msgId}
            className={`${baseControl} ${stateClasses(Boolean(error))} ${
              LeftIcon ? 'pl-10' : ''
            } ${rightSlot ? 'pr-11' : ''} ${
              props.disabled ? 'bg-surface-subtle text-ink-muted cursor-not-allowed' : ''
            } ${className}`}
            {...props}
          />
          {rightSlot && (
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center">
              {rightSlot}
            </div>
          )}
        </div>
        {error ? (
          <p id={msgId} role="alert" className="text-xs font-medium text-danger mt-1">
            {error}
          </p>
        ) : helperText ? (
          <p id={msgId} className="text-xs text-ink-muted mt-1">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export const Textarea = forwardRef(
  ({ label, error, helperText, id: providedId, className = '', ...props }, ref) => {
    const autoId = useId();
    const id = providedId || autoId;
    const msgId = error ? `${id}-error` : helperText ? `${id}-help` : undefined;

    return (
      <div>
        {label && (
          <label htmlFor={id} className="block text-xs font-bold text-ink-secondary mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={msgId}
          className={`${baseControl} min-h-[84px] ${stateClasses(Boolean(error))} ${className}`}
          {...props}
        />
        {error ? (
          <p id={msgId} role="alert" className="text-xs font-medium text-danger mt-1">
            {error}
          </p>
        ) : helperText ? (
          <p id={msgId} className="text-xs text-ink-muted mt-1">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export const Select = forwardRef(
  ({ label, error, id: providedId, children, className = '', ...props }, ref) => {
    const autoId = useId();
    const id = providedId || autoId;

    return (
      <div>
        {label && (
          <label htmlFor={id} className="block text-xs font-bold text-ink-secondary mb-1.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          aria-invalid={Boolean(error) || undefined}
          className={`${baseControl} font-semibold ${stateClasses(Boolean(error))} ${className}`}
          {...props}
        >
          {children}
        </select>
        {error && (
          <p role="alert" className="text-xs font-medium text-danger mt-1">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Input;
