// Resolve caminhos de /public respeitando o "base" do Vite, para que a
// publicação estática funcione também em subdiretórios.
export function asset(path) {
  return import.meta.env.BASE_URL + String(path).replace(/^\/+/, '')
}
