import React, { createContext, useContext, useState, useEffect } from 'react';
import { organizationService } from '../services/organizationService';

export const OrganizationContext = createContext({
	organization: null,
	updateOrganization: async () => {},
	loadOrganization: async () => {}
});

export const OrganizationProvider = ({ children }) => {
	const [organization, setOrganization] = useState(null);
	const [isLoaded, setIsLoaded] = useState(false);

	// Load existing organization on mount
	useEffect(() => {
		const loadExisting = async () => {
			try {
				const result = await organizationService.getOrganizationProfile();
				if (result.success && result.data) {
					const profile = result.data.profile || result.data;
					setOrganization(profile);
				}
			} catch (error) {
				console.error('Error loading organization:', error);
			} finally {
				setIsLoaded(true);
			}
		};
		loadExisting();
	}, []);

	const loadOrganization = async () => {
		try {
			const result = await organizationService.getOrganizationProfile();
			if (result.success && result.data) {
				const profile = result.data.profile || result.data;
				setOrganization(profile);
				return profile;
			}
			return null;
		} catch (error) {
			console.error('Error loading organization:', error);
			return null;
		}
	};

	const updateOrganization = async (data) => {
		// Persist to backend and update local state
		try {
			const resp = await organizationService.create(data);
			// organizationService returns { success: boolean, data: ... } on success
			if (!resp || resp.success === false) {
				// bubble up the error so callers can show messages
				const err = resp?.error || new Error('Failed to save organization');
				throw err;
			}
			// resp.data is the stored organization object
			setOrganization(resp.data || resp);
			return resp.data || resp;
		} catch (err) {
			// In dev fallback, set local state anyway
			setOrganization(data);
			throw err;
		}
	};

	return (
		<OrganizationContext.Provider value={{ organization, updateOrganization, loadOrganization, isLoaded }}>
			{children}
		</OrganizationContext.Provider>
	);
};

export const useOrganization = () => {
	const ctx = useContext(OrganizationContext);
	if (!ctx) throw new Error('useOrganization must be used within OrganizationProvider');
	return ctx;
};
