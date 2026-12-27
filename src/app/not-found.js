import PublicLayout from "./(publico)/layout";
import PublicNotFound from "./(publico)/not-found";

export const metadata = {
  title: "Página não encontrada | Padaria Don'Ana",
};

export default function NotFound() {
  return (
    <PublicLayout>
      <PublicNotFound />
    </PublicLayout>
  );
}
