export function WhatsAppLink({
  link,
  mensagem = "Olá! Gostaria de saber mais informações.",
  children = "Fale conosco pelo WhatsApp",
  className,
  "aria-label": ariaLabel,
}) {
  const url = new URL(link);
  const conversaDireta = url.hostname === "wa.me" && /^\/\d+\/?$/.test(url.pathname);
  if (conversaDireta && !url.searchParams.has("text")) {
    url.searchParams.set("text", mensagem);
  }

  return (
    <a
      className={className}
      href={url.href}
      aria-label={ariaLabel}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
