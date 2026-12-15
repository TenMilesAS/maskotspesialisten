const menu = document.querySelector('.mobile')
const nav = document.querySelector('#nav')
const groups = nav.querySelectorAll('details')
const form = document.querySelector('#kontakt form')
const statusText = document.querySelector('#kontakt .status')

function closeNav() {
  menu.setAttribute('aria-expanded', 'false')
  groups.forEach(group => group.open = false)
}

menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') closeNav()
  else menu.setAttribute('aria-expanded', 'true')
})

groups.forEach(group => {
  group.addEventListener('toggle', () => {
    if (group.open) groups.forEach(other => {
      if (other !== group) other.open = false
    })
  })
})

document.addEventListener('click', e => {
  if (!e.target.closest('.bar') || e.target.closest('nav a')) closeNav()
})
document.addEventListener('focusin', e => {
  if (!e.target.closest('.bar')) closeNav()
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const open = nav.querySelector('details[open]')
  if (open) {
    open.open = false
    open.querySelector('summary').focus()
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    closeNav()
    menu.focus()
  }
})
matchMedia('(max-width: 960px)').addEventListener('change', closeNav)

document.querySelectorAll('[data-open]').forEach(trigger => {
  const dialog = document.getElementById(trigger.dataset.open)
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.addEventListener('click', () => {
    const fromMenu = menu.getAttribute('aria-expanded') === 'true'
    closeNav()
    if (fromMenu) menu.focus()
    if (dialog.id === 'kontakt' && form.hidden) {
      form.hidden = false
      statusText.textContent = ''
    }
    dialog.showModal()
    dialog.querySelector('video')?.play().catch(() => {})
  })
})
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => {
    const video = dialog.querySelector('video')
    if (video) {
      video.pause()
      video.currentTime = 0
    }
  })
})

const files = form.elements.vedlegg
files.addEventListener('change', () => {
  const invalid = Array.from(files.files).some(file => file.size > 10000000 || !/\.(jpe?g|png|pdf)$/i.test(file.name))
  files.setCustomValidity(invalid ? 'Velg JPG, PNG eller PDF på maks 10 MB per fil.' : '')
  files.reportValidity()
})

form.addEventListener('submit', async event => {
  event.preventDefault()
  const button = form.querySelector('button')
  if (button.disabled) return
  button.disabled = true
  button.textContent = 'Sender …'
  statusText.textContent = ''
  const payload = new FormData(form)
  if (!files.files.length) payload.delete('vedlegg')
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: payload, headers: { Accept: 'application/json' }
    })
    if (!response.ok) throw new Error()
    form.reset()
    form.hidden = true
    statusText.textContent = 'Takk for forespørselen! Vi tar kontakt med deg snart.'
  } catch {
    statusText.textContent = 'Vi fikk ikke bekreftet innsendingen. Prøv igjen eller send forespørselen på e-post til hei@maskotspesialisten.no.'
    statusText.scrollIntoView({ block: 'nearest' })
  } finally {
    button.disabled = false
    button.textContent = 'Send forespørsel'
  }
})
if (location.hash === '#kontakt') document.querySelector('[data-open="kontakt"]').click()
