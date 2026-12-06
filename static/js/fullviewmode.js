document.addEventListener("DOMContentLoaded", function () {
  const wrappers = document.querySelectorAll(".fullviewmode-wrapper")

  wrappers.forEach((wrapper) => {
    const openLink = wrapper.querySelector(".js-fullviewmode-open")
    if (!openLink) return

    // Create overlay
    const overlay = document.createElement("div")
    overlay.className = "fullviewmode-overlay"

    // Close function
    const closeOverlay = () => {
      overlay.style.display = "none"
    }

    // Bootstrap close button
    const closeBtn = document.createElement("button")
    closeBtn.type = "button"
    closeBtn.className = "btn btn-outline-secondary fullviewmode-btn_close"
    closeBtn.textContent = "Close fullscreen view"
    closeBtn.setAttribute("aria-label", "Close")
    closeBtn.addEventListener("click", closeOverlay)
    overlay.appendChild(closeBtn)

    // Wrap content to inherit Docsy typography/colors
    const contentWrapper = document.createElement("div")
    contentWrapper.className = "td-content"
    overlay.appendChild(contentWrapper)

    // Click outside content to close
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeOverlay()
    })

    // Esc key to close (once per overlay)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.style.display === "block") {
        closeOverlay()
      }
    })

    document.body.appendChild(overlay)

    // Open overlay
    openLink.addEventListener("click", (e) => {
      e.preventDefault()
      e.stopPropagation()

      // Rebuild the clone fresh each open so mermaid re-renders at overlay size
      contentWrapper.innerHTML = ""
      const contentClone = wrapper.cloneNode(true)
      contentClone.querySelectorAll(".js-fullviewmode-open").forEach((el) => el.remove())

      // Restore raw diagram source into cloned .mermaid elements so mermaid
      // re-renders them instead of copying the already-rendered SVG
      const clonedMermaids = contentClone.querySelectorAll(".mermaid")
      clonedMermaids.forEach((el) => {
        const src = el.getAttribute("data-diagram-source")
        if (src) {
          el.removeAttribute("data-processed")
          el.textContent = src
        }
      })

      contentWrapper.appendChild(contentClone)
      overlay.style.display = "block"

      if (typeof mermaid !== "undefined" && clonedMermaids.length > 0) {
        mermaid.run({ nodes: clonedMermaids })
      }
    })
  })
})
