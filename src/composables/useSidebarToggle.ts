import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/index'

/**
 * Composable for sidebar toggle functionality
 * Provides reactive state and methods for managing sidebar collapse/expand
 */
export const useSidebarToggle = () => {
	const userStore = useUserStore()

	// Reactive state
	const isCollapsed = computed(() => userStore.getMenuCollapse)
	const isAnimating = ref(false)

	// Toggle function with animation state
	const toggleSidebar = async () => {
		if (isAnimating.value) return // Prevent rapid clicking

		isAnimating.value = true
		try {
			userStore.changeCollapse(!isCollapsed.value)

			// Add a small delay to prevent rapid clicking
			await new Promise((resolve) => setTimeout(resolve, 300))
		} finally {
			isAnimating.value = false
		}
	}

	// Force collapse sidebar
	const collapseSidebar = () => {
		if (!isCollapsed.value) {
			userStore.changeCollapse(true)
		}
	}

	// Force expand sidebar
	const expandSidebar = () => {
		if (isCollapsed.value) {
			userStore.changeCollapse(false)
		}
	}

	// Get button props for consistent styling
	const getButtonProps = (customStyle?: string) => ({
		style: `cursor: pointer; margin-bottom: 10px; transition: all 0.3s ease; ${customStyle || ''}`,
		class: {
			'sidebar-toggle-btn': true,
			'is-collapsed': isCollapsed.value,
			'is-animating': isAnimating.value,
		},
	})

	// Get button events
	const getButtonEvents = () => ({
		onClick: toggleSidebar,
		onMouseEnter: () => {
			// Optional: Add hover effects
		},
		onMouseLeave: () => {
			// Optional: Remove hover effects
		},
	})

	return {
		// State
		isCollapsed,
		isAnimating,

		// Methods
		toggleSidebar,
		collapseSidebar,
		expandSidebar,

		// Helpers
		getButtonProps,
		getButtonEvents,

		// Computed
		sidebarWidth: computed(() => (isCollapsed.value ? '70px' : '250px')),
		toggleIcon: computed(() => (isCollapsed.value ? '▶' : '◀')),
	}
}
