import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocurrió un error inesperado.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EEF6EA] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#DCE8D8] p-8 shadow-xl text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-[#063D35]">
              Algo salió mal en la sesión
            </h2>
            <p className="text-xs text-[#75817A] leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] text-white text-sm font-semibold hover:bg-[#0A4D43] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recargar plataforma</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
