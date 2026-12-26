export function PreferenceHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="suite-title">
      <span>Preferences</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
