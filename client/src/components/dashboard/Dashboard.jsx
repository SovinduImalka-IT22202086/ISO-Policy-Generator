import React, { useEffect, useState } from 'react';
import StatusTiles from './StatusTiles';
import RecentActivity from './RecentActivity';
import { adminService } from '../../services/adminService';
import { organizationService } from '../../services/organizationService';

export default function Dashboard(){
	const [stats, setStats] = useState(null);
	const [activity, setActivity] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let mounted = true;
		const load = async () => {
			setLoading(true);
				try {
					// Try organization-level endpoints first (works for non-admin users)
					const orgResp = await organizationService.getOrganizationStats();
					if (orgResp?.success && orgResp.data) {
						setStats(orgResp.data);
					} else {
						// fallback to admin stats if available
						try {
							const adminResp = await adminService.getDashboardStats();
							setStats(adminResp.data || adminResp || null);
						} catch (e) {
							setStats(null);
						}
					}

					// activity: try organization activity endpoint first, otherwise admin activity
					try {
						const actResp = await organizationService.getOrganizationActivity(10);
						if (actResp?.success) {
							setActivity(actResp.data || []);
						} else {
							const adminAct = await adminService.getRecentActivity(10);
							setActivity(adminAct.data || adminAct || []);
						}
					} catch (e) {
						try {
							const adminAct = await adminService.getRecentActivity(10);
							setActivity(adminAct.data || adminAct || []);
						} catch (errAct) {
							setActivity([]);
						}
					}
			} catch (err) {
				console.error('Failed to load dashboard data', err);
			} finally {
				if (mounted) setLoading(false);
			}
		};

		load();
		return () => { mounted = false; };
	}, []);

	return (
		<div style={{ padding: '1.5rem' }}>
			<h1 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.5rem' }}>Overview</h1>
			<StatusTiles stats={stats} />
			<RecentActivity items={activity} loading={loading} />
		</div>
	);
}
