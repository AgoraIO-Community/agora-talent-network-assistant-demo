import "./style.css";
export const metadata = {
  title: "Talent network · Voice preview",
  description: "Practice a startup talent application with Quinn.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
