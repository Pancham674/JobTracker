export interface JobItem {
	hyperlinks: Record<string, string>,
	applyDeadline: string,
	model: WorkingModels,
	travelTime: string,
	applyDate: string,
	location: string,
	company: string,
	status: Status,
	title: string,
	notes: string,
	id: number,
}

/**Returned object from the server that contains the filtered records and other info about the current page */
export interface PageInfo {
	filteredRecords: JobItem[],
	filteredRecordsCount: number,
	hasNextPage: boolean,
	hasPrevPage: boolean,
	lastIdOfPrevPage: number, 
	unfilteredRecordsCount: number
}

/**Contains filters for the page*/
export interface Filters {
	startDate: string | undefined,
	status: number[] | undefined,
	pageSize: number | undefined,
    lastId: number | undefined,
	endDate: string| undefined,
	query: string | undefined
}

export enum Status {
	Waiting,
	Declined,
	Interviewed,
	Offer
}

export function convertToStatusString(value: number) {
	const status = ["Waiting", "Declined", "Interviewed", "Offer"];
	return status[value];
}

export enum WorkingModels {
	OnSite,
	Hybrid,
	FullRemote
}

export function convertToWorkingModelString(value: number) {
	const workingModels = ["On Site", "Hybrid", "Full Remote"];
	return workingModels[value];
}

/**Used for page navigation */
export type PageActions = "Previous" | "Next";

/**Used for showing/hiding a component */
export type ToggleActions = "Hide" | "Show";

/**Default parameter date will be todays date if left empty*/
export function getDateForDateInputs(date = new Date()) {
	const offset = date.getTimezoneOffset();
	date = new Date(date.getTime() - (offset*60*1000));
	const dateString = date.toISOString().split("T")[0];	
	return dateString;
}

export function getDateAsLocaleString(date: string) {
    return new Date(date).toLocaleString().split(",")[0];
}