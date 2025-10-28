import React from 'react'

export default function CopyToClipboardButton({ textToCopy }){
  const copy = async ()=> {
    try {
      await navigator.clipboard.writeText(textToCopy || '')
      alert('Copied!')
    } catch(e){
      alert('Copy failed')
    }
  }
  return <button onClick={copy}>Copy Path</button>
}
