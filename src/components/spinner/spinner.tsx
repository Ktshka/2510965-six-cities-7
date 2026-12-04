import './spinner.css';

function Spinner() {
  return (
    <div className="spinner" role="status" aria-label="Loading">
      <span className="spinner__circle" />
      <span className="spinner__text">Loading offers...</span>
    </div>
  );
}

export default Spinner;
