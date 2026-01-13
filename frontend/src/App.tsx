import ProductTable from './components/ProductTable';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Product List</h1>
      </header>
      <main className="App-main">
        <ProductTable />
      </main>
    </div>
  );
}

export default App;