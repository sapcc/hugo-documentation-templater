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
      // Remove cloned source scripts to avoid duplicate IDs in the DOM.
      contentClone.querySelectorAll('script[type="application/json"][id^="mermaid-src-"]').forEach((el) => el.remove())

      // Restore raw diagram source into cloned .mermaid elements so mermaid
      // re-renders them instead of copying the already-rendered SVG.
      // Source is stored in a <script type="application/json"> referenced by
      // data-source-id to survive HTML attribute newline normalization.
      //
      // Note: BPMN diagrams are intentionally not handled here. The BPMN
      // shortcode opens fullscreen via its own viewer.html page in a new tab
      // and does not use this overlay at all.
      const clonedMermaids = [...contentClone.querySelectorAll(".mermaid")]
      clonedMermaids.forEach((el) => {
        const sourceId = el.getAttribute("data-source-id")
        const sourceScript = sourceId ? document.getElementById(sourceId) : null
        if (!sourceScript) return
        let src
        try {
          // Hugo double-encodes jsonify output inside <script> tags, producing
          // a JSON string wrapping the object — parse twice to unwrap it.
          let parsed = JSON.parse(sourceScript.textContent)
          if (typeof parsed === "string") parsed = JSON.parse(parsed)
          src = parsed.src
        } catch (e) {
          console.error("JSON.parse failed for", sourceId, e)
          return
        }
        if (typeof src !== "string" || src === "") {
          console.warn("mermaid source missing or empty for", sourceId)
          return
        }
        const fresh = document.createElement("div")
        fresh.className = "mermaid"
        fresh.textContent = src
        el.replaceWith(fresh)
      })

      // Re-query after replacements. Elements where source lookup failed are
      // left as already-rendered divs with data-processed set by mermaid, so
      // mermaid.run() skips them harmlessly.
      const freshMermaids = [...contentClone.querySelectorAll(".mermaid")]

      contentWrapper.appendChild(contentClone)
      overlay.style.display = "block"

      if (typeof mermaid !== "undefined" && freshMermaids.length > 0) {
        mermaid.run({ nodes: [...freshMermaids] }).catch((err) => {
          console.error("mermaid.run failed:", err)
        })
      }
    })
  })
})
