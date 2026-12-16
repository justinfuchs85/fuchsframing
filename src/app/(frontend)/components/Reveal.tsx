/** Layout wrapper. It used to fade things in on scroll; that's gone on purpose. */
export function Reveal({ children, className = '', as: Tag = 'div' }: { children: React.ReactNode; className?: string; delay?: number; as?: any }) {
  return <Tag className={className || undefined}>{children}</Tag>
}
