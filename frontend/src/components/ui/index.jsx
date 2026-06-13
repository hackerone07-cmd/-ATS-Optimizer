import React, { useRef } from "react";
import ThemeToggle from "./ThemeToggle.jsx";
import "./ui.scss";

export { ThemeToggle };

export const Button = ({ children, variant = "primary", size = "md", disabled = false, className = "", ...props }) => (
  <button
    className={`ui-btn ui-btn--${variant} ui-btn--${size} ${disabled ? "ui-btn--disabled" : ""} ${className}`}
    disabled={disabled}
    {...props}
  >
    {children}
  </button>
);

export const Card = ({ children, className = "", ...props }) => (
  <div className={`ui-card ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ children, className = "", ...props }) => (
  <div className={`ui-card__header ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = "", ...props }) => (
  <h3 className={`ui-card__title ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ children, className = "", ...props }) => (
  <p className={`ui-card__description ${className}`} {...props}>
    {children}
  </p>
);

export const Input = ({ label, error, className = "", ...props }) => (
  <div className={`ui-input-group ${error ? "ui-input-group--error" : ""} ${className}`}>
    {label && <label className="ui-input-group__label">{label}</label>}
    <input className="ui-input-group__input" {...props} />
    {error && <span className="ui-input-group__error">{error}</span>}
  </div>
);

export const Badge = ({ children, variant = "default", className = "", ...props }) => (
  <span className={`ui-badge ui-badge--${variant} ${className}`} {...props}>
    {children}
  </span>
);

export const Progress = ({ value = 0, max = 100, className = "", ...props }) => (
  <div className={`ui-progress ${className}`} {...props}>
    <div
      className="ui-progress__bar"
      style={{ width: `${Math.min(100, Math.max(0, (value / max) * 100))}%` }}
    />
  </div>
);

export const Skeleton = ({ className = "", ...props }) => (
  <div className={`ui-skeleton ${className}`} {...props} />
);

export const FileUploader = ({ onFile, accept = ".pdf", className = "", ...props }) => {
  const inputRef = useRef(null);

  return (
    <div
      className={`ui-file-uploader ${className}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer.files[0]) onFile?.(e.dataTransfer.files[0]);
      }}
      {...props}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p>Drop a file here or <strong>click to browse</strong></p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: "none" }}
        onChange={(e) => {
          if (e.target.files[0]) onFile?.(e.target.files[0]);
        }}
      />
    </div>
  );
};
