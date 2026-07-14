export default function Footer() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="max-w-6xl mx-auto px-5 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 md:col-span-1">
          <div className="font-display text-lg mb-2">Axorvian</div>
          <p className="text-mute">Everyday objects, made to last. Designed and shipped from a small warehouse, one order at a time.</p>
        </div>
        <div>
          <div className="font-medium mb-3">Shop</div>
          <ul className="space-y-2 text-mute">
            <li>Audio</li>
            <li>Wearables</li>
            <li>Home &amp; Living</li>
            <li>Desk &amp; Office</li>
          </ul>
        </div>
        <div>
          <div className="font-medium mb-3">Support</div>
          <ul className="space-y-2 text-mute">
            <li>Shipping &amp; returns</li>
            <li>Order tracking</li>
            <li>Contact us</li>
          </ul>
        </div>
        <div>
          <div className="font-medium mb-3">Company</div>
          <ul className="space-y-2 text-mute">
            <li>About Axorvian</li>
            <li>Careers</li>
            <li>Press</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-6 text-center text-xs text-mute">© {new Date().getFullYear()} Axorvian. Built for the Axorvian Internship Program.</div>
    </footer>
  )
}
