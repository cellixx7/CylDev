import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; /** O que aparece no lugar se o conteúdo falhar. */ reserva?: ReactNode; aoFalhar?: () => void };

/**
 * Segura a falha de um pedaço da página. Sem isto, um arquivo carregado sob demanda que não chega (rede caiu, ou saiu uma
 * versão nova do site com a página aberta) faz o React desmontar tudo e a página fica em branco.
 */
export class Protecao extends Component<Props, { falhou: boolean }> {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  componentDidCatch() {
    this.props.aoFalhar?.();
  }

  render() {
    return this.state.falhou ? (this.props.reserva ?? null) : this.props.children;
  }
}
