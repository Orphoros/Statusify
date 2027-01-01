import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/app';
import {AppProvider} from '@/provider';
import '@/main.css';

ReactDOM.createRoot(document.querySelector('#root')!).render(
	<React.StrictMode>
		<AppProvider>
			<App />
		</AppProvider>
	</React.StrictMode>,
);
