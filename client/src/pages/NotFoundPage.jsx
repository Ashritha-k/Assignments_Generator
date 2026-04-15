function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-8 rounded-xl shadow-md text-center">
        <h1 className="text-3xl font-bold text-red-500 mb-4">404</h1>
        <p className="text-slate-600">Page not found</p>
      </div>
    </div>
  );
}

export default NotFoundPage;