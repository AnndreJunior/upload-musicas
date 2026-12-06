const filesList = document.querySelector('.files-list')
const btnBrowse = document.querySelector('.btn-browse')
const btnSend = document.querySelector('.btn-send')
const btnClear = document.querySelector('.btn-clear')
const uploadForm = document.querySelector('#upload-form')

/** @type {HTMLInputElement} */
const filesInput = document.querySelector('#files-input')

const btnSendLabel = btnSend.querySelector('.btn-label')

let selectedFiles = []

function setSending(isSending) {
  btnSend.classList.toggle('is-loading', isSending)
  btnSend.classList.toggle('btn-disabled', isSending)
  btnSend.setAttribute('aria-busy', String(isSending))
  btnSendLabel.textContent = isSending ? 'Enviando...' : 'Enviar'
  btnClear.classList.toggle('btn-disabled', isSending)
}

function clearSelectedFiles() {
  selectedFiles = []
  renderEmptyState()
}

function renderEmptyState() {
  filesList.innerHTML = ''
  const emptyLi = document.createElement('li')
  emptyLi.textContent = 'Nenhum arquivo selecionado.'
  filesList.appendChild(emptyLi)
}

function renderFilesList() {
  filesList.innerHTML = ''

  if (selectedFiles.length === 0) {
    renderEmptyState()
    return
  }

  for (const file of selectedFiles) {
    const li = document.createElement('li')
    li.classList.add('file-item')

    const span = document.createElement('span')
    span.classList.add('file-name')
    span.setAttribute('title', file.name)
    span.textContent = file.name

    const button = document.createElement('button')
    button.classList.add('btn-file-action')
    button.setAttribute('type', 'button')

    const i = document.createElement('i')
    i.classList.add('bi', 'bi-file-earmark-minus-fill')

    button.addEventListener('click', () => {
      selectedFiles = selectedFiles.filter((item) => item !== file)
      renderFilesList()
    })

    button.appendChild(i)
    li.appendChild(span)
    li.appendChild(button)
    filesList.appendChild(li)
  }
}

btnBrowse.addEventListener('click', () => {
  filesInput.showPicker()
})

btnClear.addEventListener('click', clearSelectedFiles)

filesInput.addEventListener('change', () => {
  if (filesInput.files && filesInput.files.length > 0) {
    const newFiles = Array.from(filesInput.files).filter((newFile) => {
      const isDuplicate = selectedFiles.some(
        (existingFile) =>
          existingFile.name === newFile.name &&
          existingFile.size === newFile.size &&
          existingFile.lastModified === newFile.lastModified,
      )
      return !isDuplicate
    })

    selectedFiles = [...selectedFiles, ...newFiles]
    renderFilesList()
    filesInput.value = ''
  }
})

uploadForm.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (selectedFiles.length === 0) {
    alert('Nenhuma música selecionada para upload.')
    return
  }

  const failedFiles = []

  setSending(true)

  try {
    for (const file of selectedFiles) {
      try {
        const response = await fetch('/upload', {
          method: 'POST',
          headers: {
            'x-filename': file.name,
          },
          body: file,
        })

        if (!response.ok) {
          failedFiles.push(file.name)
        }
      } catch (err) {
        console.error(err)
        failedFiles.push(file.name)
      }
    }
  } finally {
    setSending(false)
  }

  if (failedFiles.length > 0) {
    alert(`${failedFiles.length} músicas falharam: ${failedFiles.join(', ')}.`)
  } else {
    alert('Todas as músicas foram enviadas com sucesso!')
  }

  clearSelectedFiles()
})
