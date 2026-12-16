// Animações de entrada e progresso da leitura
const select = selector => document.querySelector(selector)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const hero = select('.parallax')
const progress = select('#progress')

if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('visible')
      observer.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.reveal').forEach(item => observer.observe(item))
  document.body.classList.add('ready')
}

function updateScroll() {
  const height = Math.max(1, document.documentElement.scrollHeight - innerHeight)
  progress.style.width = Math.min(100, Math.max(0, scrollY / height * 100)) + '%'
  const offset = Math.max(0, Math.min(hero.clientHeight * 0.028, scrollY * 0.04))
  hero.style.transform = motion.matches ? 'none' : 'scale(1.06) translateY(' + offset + 'px)'
}
window.addEventListener('scroll', updateScroll, { passive: true })
window.addEventListener('resize', updateScroll)
window.addEventListener('load', updateScroll)
updateScroll()

// O briefing fica no navegador até a pessoa decidir compartilhar.
const dialog = select('#briefDialog')
const statusText = select('#briefStatus')
const form = select('.brief-form')
select('#briefOpen').onclick = () => {
  statusText.replaceChildren()
  dialog.showModal()
  select('#briefName').focus()
}
select('.close-dialog').onclick = () => dialog.close()
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})
form.addEventListener('input', () => statusText.replaceChildren())
form.addEventListener('submit', async event => {
  event.preventDefault()
  const services = new FormData(form).getAll('service')
  const details = select('#briefDetails').value.trim()
  const message = [
    'Olá, Core Social! Gostaria de solicitar um orçamento.',
    'Marca: ' + select('#briefName').value.trim(),
    services.length && 'Serviços: ' + services.join(', '),
    details && 'Sobre o projeto: ' + details
  ].filter(Boolean).join('\n')
  try {
    await navigator.clipboard.writeText(message)
    statusText.textContent = 'Briefing copiado! Cole o texto na conversa do WhatsApp.'
  } catch {
    const field = document.createElement('textarea')
    field.readOnly = true
    field.rows = 5
    field.setAttribute('aria-label', 'Briefing pronto para copiar')
    field.value = message
    statusText.replaceChildren('Selecione e copie o texto abaixo.', field)
    field.select()
  }
})
