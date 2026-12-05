import { Component } from 'react'

/**
 * Catches unexpected rendering errors in child views and offers safe recovery.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="empty" role="alert">
          <p>Something went wrong while rendering this view.</p>
          <button
            type="button"
            className="action empty-cta"
            onClick={() => this.setState({ hasError: false })}
          >
            Reload view
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
