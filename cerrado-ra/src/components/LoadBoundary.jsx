import { Component } from 'react'

// Captura falhas ao baixar ou montar partes carregadas sob demanda
// (por exemplo, sem conexão) e devolve o controle à tela.
export default class LoadBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
