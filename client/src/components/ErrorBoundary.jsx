import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-black text-green-500 p-10 font-mono">
                    <h1 className="text-2xl font-bold mb-4">Spacecraft Malfunction (App Crashed)</h1>
                    <div className="bg-gray-900 p-4 rounded border border-green-500/50 mb-4">
                        <p className="font-bold text-red-400">{this.state.error?.toString()}</p>
                    </div>
                    <details className="whitespace-pre-wrap text-xs text-gray-400">
                        {this.state.errorInfo?.componentStack}
                    </details>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 bg-green-500 text-black px-4 py-2 rounded font-bold hover:bg-green-400"
                    >
                        Reboot System (Refresh)
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
