// A document navigation lets the browser animate the identity card across routes.
export function DocumentLink({ href, children, ...props }) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
