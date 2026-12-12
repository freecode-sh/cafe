// Edit each entry as [name, description, price in dollars]. Keep names unique.
const menu = {
  Coffee: [
    ['Cherry latte', 'House cherry syrup, espresso, whole milk', 6],
    ['Flat white', 'Double espresso, silky steamed milk', 5],
    ['Cortado', 'Equal parts espresso and steamed milk', 4.5],
    ['Cold brew', 'Slow steeped overnight, served over ice', 5],
  ],
  Tea: [
    ['Iced matcha', 'Stone-ground matcha, oat milk', 6],
    ['London fog', 'Earl Grey, vanilla, steamed milk', 5],
  ],
  Pastries: [
    ['Cherry galette', 'Local cherries, flaky butter crust', 5],
    ['Cardamom bun', 'Twisted brioche, orange sugar', 4.5],
    ['Almond croissant', 'Toasted almonds, frangipane', 5.5],
  ],
}
const tray = new Map()
const tabs = document.querySelector('.tabs')
const dialog = document.querySelector('dialog')
const money = (price) => '$' + price.toFixed(2)

function button(label, action) {
  const element = document.createElement('button')
  element.textContent = label
  element.onclick = action
  return element
}

function quantity(name) {
  const controls = document.createElement('div')
  controls.className = 'quantity'
  function adjust(by) {
    const next = (tray.get(name) || 0) + by
    if (next) tray.set(name, next)
    else tray.delete(name)
    refresh()
  }
  const count = tray.get(name)
  if (count) {
    const minus = button('−', () => adjust(-1))
    minus.setAttribute('aria-label', 'Remove one ' + name)
    controls.append(minus, String(count))
  }
  const plus = button('+', () => adjust(1))
  plus.setAttribute('aria-label', 'Add one ' + name)
  controls.append(plus)
  return controls
}

let active = Object.keys(menu)[0]
for (const category of Object.keys(menu)) {
  tabs.append(
    button(category, () => {
      active = category
      refresh()
    }),
  )
}

function refresh() {
  const focus = document.activeElement.getAttribute('aria-label')
  for (const tab of tabs.children)
    tab.setAttribute('aria-pressed', String(active === tab.textContent))
  const items = document.querySelector('.items')
  const receipt = document.querySelector('.receipt')
  items.replaceChildren()
  receipt.replaceChildren()
  let subtotal = 0,
    count = 0
  for (const [category, entries] of Object.entries(menu)) {
    for (const [name, description, price] of entries) {
      if (active === category) {
        const row = document.createElement('div')
        row.className = 'item'
        row.innerHTML = '<div><b></b><p></p></div>'
        row.querySelector('b').textContent = name
        row.querySelector('p').textContent = description
        row.append(money(price), quantity(name))
        items.append(row)
      }
      if (tray.has(name)) {
        const total = price * tray.get(name)
        const line = document.createElement('div')
        line.className = 'title'
        line.append(name, quantity(name), money(total))
        receipt.append(line)
        subtotal += total
        count += tray.get(name)
      }
    }
  }
  if (!count) receipt.textContent = 'Your tray is empty.'
  document.querySelector('#count').textContent = count
  document.querySelector('#subtotal').textContent = money(subtotal)
  document.querySelector('#clear').hidden = !count
  if (focus) {
    const container = dialog.open ? receipt : items
    const target = container.querySelector('[aria-label="' + CSS.escape(focus) + '"]')
    ;(target || container.querySelector('button') || dialog.querySelector('button')).focus({
      preventScroll: true,
    })
  }
}
document.querySelector('#slip').onclick = () => dialog.showModal()
document.querySelector('#clear').onclick = () => {
  tray.clear()
  refresh()
  dialog.close()
}
refresh()
