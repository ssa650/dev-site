export default function StarFieldBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden" 
      style={{
        backgroundImage: 'url(/images/background/starfield.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        opacity: 0.95
      }}
    />
  );
}
