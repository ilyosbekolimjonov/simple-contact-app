document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm')
    const phoneInput = document.getElementById('phone')
    const phoneError = document.getElementById('phone-error')
    const capitalizeInputs = document.querySelectorAll('[data-capitalize]')
    const contactList = document.getElementById('contact-list')
    const searchInput = document.getElementById('search-input')
    const noContactsMessage = document.getElementById('no-contacts-message')
    const submitButton = contactForm.querySelector('button[type="submit"]')

    let contacts = []
    let editingId = null

    function toTitleCase(str) {
        if (!str) return ''
        return str.toLowerCase().split(' ').map(word => {
            return word.charAt(0).toUpperCase() + word.slice(1)
        }).join(' ')
    }

    function validatePhoneNumber(phone) {
        const cleaned = phone.replace(/[^\d+]/g, '')

        if (cleaned.length === 9 && cleaned.startsWith('9' || '5' || '2')) return true
        if (cleaned.length === 12 && cleaned.startsWith('998')) return true
        if (cleaned.length === 13 && cleaned.startsWith('+998')) return true

        return false
    }

    function normalizePhoneNumber(phone) {
        let cleaned = phone.replace(/[^\d+]/g, '')

        if (cleaned.length === 9) {
            cleaned = '998' + cleaned
        }
        if (cleaned.length === 12 && cleaned.startsWith('998')) {
            const body = cleaned
            return `+${body.substring(0, 3)} ${body.substring(3, 5)} ${body.substring(5, 8)} ${body.substring(8, 10)} ${body.substring(10, 12)}`
        }
        if (cleaned.length === 13 && cleaned.startsWith('+998')) {
            const body = cleaned.substring(1)
            return `+${body.substring(0, 3)} ${body.substring(3, 5)} ${body.substring(5, 8)} ${body.substring(8, 10)} ${body.substring(10, 12)}`
        }
        return phone
    }

    function renderContacts(filteredContacts = contacts) {
        contactList.innerHTML = ''

        if (filteredContacts.length === 0) {
            noContactsMessage.style.display = 'block'
            contactList.appendChild(noContactsMessage)
            return
        }

        noContactsMessage.style.display = 'none'

        filteredContacts.forEach((contact) => {
            const item = document.createElement('div')
            item.classList.add('contact-item')

            const name = (contact.lastName ? `${contact.firstName} ${contact.lastName}` : contact.firstName)

            item.innerHTML = `
                <div class="contact-info">
                    <strong>${name}</strong>
                    <small>Tel: ${contact.phone}</small>
                </div>
                <div class="contact-actions">
                    <button class="edit-btn" data-id="${contact.id}">Tahrirlash</button>
                    <button class="delete-btn" data-id="${contact.id}">O'chirish</button>
                </div>
            `
            contactList.appendChild(item)
        })
    }

    function deleteContact(id) {
        contacts = contacts.filter(contact => contact.id !== id)
        renderContacts()
    }

    function loadContactForEdit(id) {
        const contact = contacts.find(c => c.id === id)
        if (!contact) return

        document.getElementById('firstName').value = contact.firstName
        document.getElementById('lastName').value = contact.lastName

        phoneInput.value = contact.phone.replace(/[^\d+]/g, '')

        editingId = id
        submitButton.textContent = "Saqlash"
    }

    function saveContact(newContact) {
        if (editingId) {
            const index = contacts.findIndex(c => c.id === editingId)
            if (index !== -1) {
                contacts[index] = { ...contacts[index], ...newContact }
            }
            editingId = null
            submitButton.textContent = "Kontaktni Saqlash"
        } else {
            newContact.id = Date.now()
            contacts.push(newContact)
        }

        contactForm.reset()
        phoneInput.classList.remove('is-invalid')
        renderContacts()
    }

    phoneInput.addEventListener('input', () => {
        const value = phoneInput.value.trim()
        const isValid = validatePhoneNumber(value)

        phoneError.textContent = isValid || value.length === 0 ? "" : "Telefon raqami formati noto'g'ri. (+998 XX YYY YY YY)"
        phoneInput.classList.toggle('is-invalid', !isValid && value.length > 0)
    })

    capitalizeInputs.forEach(input => {
        input.addEventListener('blur', (event) => {
            event.target.value = toTitleCase(event.target.value)
        })
    })

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault()

        const phoneValue = phoneInput.value.trim()
        const firstName = document.getElementById('firstName').value.trim()

        if (!validatePhoneNumber(phoneValue)) {
            phoneError.textContent = "Iltimos, telefon raqami formatini to'g'rilang."
            phoneInput.classList.add('is-invalid')
            return
        }

        if (!firstName) {
            alert("Ism maydoni majburiy!")
            return
        }

        const standardizedPhone = normalizePhoneNumber(phoneValue)

        const newContactData = {
            firstName: firstName,
            lastName: document.getElementById('lastName').value.trim(),
            phone: standardizedPhone
        }

        saveContact(newContactData)
        console.log(contacts)
    })

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim()

        const filteredContacts = contacts.filter(contact => {
            const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase()
            const cleanedContactPhone = contact.phone.replace(/[^\d+]/g, '')

            const isNameMatch = fullName.includes(searchTerm)
            const isPhoneMatch = cleanedContactPhone.includes(searchTerm)
            return isNameMatch || isPhoneMatch
        })

        renderContacts(filteredContacts)
    })

    contactList.addEventListener('click', (e) => {
        const id = Number(e.target.dataset.id)

        if (e.target.classList.contains('delete-btn')) {
            if (confirm("Haqiqatan ham ushbu kontaktni o'chirmoqchimisiz?")) {
                deleteContact(id)
            }
        } else if (e.target.classList.contains('edit-btn')) {
            loadContactForEdit(id)
        }
    })

    renderContacts()
})