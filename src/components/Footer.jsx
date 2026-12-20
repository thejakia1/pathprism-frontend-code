export default function Footer() {
    return (
        <footer className="border-t border-ink-200/50 py-10 mt-16">
            <div className="max-w-7xl mx-auto px-6 text-center flex flex-col items-center gap-1.5">
                {/* <p className="text-sm font-medium text-ink-600">
                    Developed and Engineered by{' '}
                    <span className="font-semibold">Jakia A.</span>
                </p>
                <p className="text-xs text-ink-400">
                    Dept. of Computer Science and Engineering, Dhaka City College
                </p> */}
                <p className="text-xs text-ink-500 max-w-2xl leading-relaxed">
                    This site includes information from the{' '}
                    <a href="https://www.onetcenter.org/database.html" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-700">O*NET 31.0 Database</a>{' '}
                    by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the{' '}
                    <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-700">CC BY 4.0</a>{' '}
                    license. PathPrism has modified all or some of this information; USDOL/ETA has not approved,
                    endorsed, or tested these modifications. O*NET&reg; is a trademark of USDOL/ETA.
                </p>
                <p className="text-xs text-ink-300 uppercase tracking-widest mt-1">
                    PathPrism &copy; {new Date().getFullYear()} &middot; All Rights Reserved
                </p>
            </div>
        </footer>
    );
}
