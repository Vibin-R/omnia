/** The Google profile photo, or the first letter of the name when there is none. */
export function Avatar({ name, image, className }: { name: string; image: string | null; className: string }) {
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image} alt="" referrerPolicy="no-referrer" className={`rounded-full object-cover ${className}`} />
  ) : (
    <span aria-hidden className={`grid place-items-center rounded-full bg-lime/25 font-bold text-lime-deep ${className}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
