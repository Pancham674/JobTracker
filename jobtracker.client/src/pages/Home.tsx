import type { Filters, JobItem, PageInfo, PageActions, ToggleActions } from "../Globals.ts";
import { deleteJobItem, getJobItem } from "../services/api.ts";
import Interactables from "../components/Interactables.tsx";
import FullJobItem from "../components/FullJobItem.tsx";
import PageButtons from "../components/PageButtons.tsx";
import JobList from "../components/JobList.tsx";
import { useEffect, useState } from "react";
import "../css/Home.css";

export default function Home({pageInfo, loadPageInfo, pageFilters}: 
    {pageInfo: PageInfo, loadPageInfo: (pF: Filters) => Promise<void>, pageFilters: React.RefObject<Filters>}) {
    const [isFilterHidden, setIsFilterHidden] = useState(true);
    const [jobItem, setJobItem] = useState<JobItem>();

    useEffect(() => {
        addEventListener("mousedown", (e) => {
            const clickedOn = e.target as HTMLElement;
            if (!clickedOn) return;
            
            const interactables = document.getElementById("interactables") as HTMLDivElement;
            //filters should only collapse if the interactables (and their children) have not been clicked on
            if (interactables && clickedOn !== interactables && !interactables.contains(clickedOn)) setIsFilterHidden(true);
        });
    }, []);

    function loadPageInfoHideComponents() {
        loadPageInfo(pageFilters.current);
        toggleFullJobItem("Hide");
        setIsFilterHidden(true);
    }

    function onPageFlip(action: PageActions) {
        if (action === "Next") {    //current highest id is the anchor for the next page
            pageFilters.current.lastId = pageInfo!.filteredRecords[pageInfo!.filteredRecords.length -1].id;
            loadPageInfoHideComponents();
        }
        else if (action === "Previous") {
            pageFilters.current.lastId = pageInfo!.lastIdOfPrevPage;
            loadPageInfoHideComponents();
        }
    }

    function searchAndFilter(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        //grap all formdata and use it for the filter
        const formData = Object.fromEntries(new FormData(e.currentTarget).entries());
        const statArr = Array.from((e.currentTarget["status"] as HTMLSelectElement).selectedOptions).map(o => Number(o.value));
        const prevFilters = pageFilters.current;
        
        pageFilters.current = {
            startDate: formData["start-date"].toString(),
	        status:  statArr,
	        pageSize: Number(formData["page-size"]),
            lastId: undefined,
	        endDate: formData["end-date"].toString(),
	        query:  formData["search-query"].toString()
        };

        //if nothing changed then do nothing
        if (JSON.stringify(prevFilters) !== JSON.stringify(pageFilters.current)) loadPageInfoHideComponents();
    }

    function onResetAll(){
        pageFilters.current = {
            startDate: undefined,
	        status:  undefined,
	        pageSize: undefined,
            lastId: undefined,
	        endDate: undefined,
	        query:  undefined
        };
        loadPageInfoHideComponents();
    }

    async function onJobItemClick(clickedId: number) {
        if (jobItem?.id === clickedId) toggleFullJobItem("Show");
        else if (jobItem?.id != clickedId) {
            try {
                setJobItem(await getJobItem(clickedId));
            } catch (e) { console.warn(e); }

            toggleFullJobItem("Show")
        }
    }

    async function deleteItem() {
        toggleFullJobItem("Hide");
     
        try {
            await deleteJobItem(jobItem!.id);
        }
        catch (e) {
            console.warn(e)
        }
        //since we stay on the same page, the items after this id will go up by one
        pageFilters.current.lastId = pageInfo!.filteredRecords[0].id -1; 
        loadPageInfoHideComponents();
    }

    function toggleFullJobItem(action: ToggleActions) {
        const fullJobEl: HTMLDivElement = document.getElementById("full-job") as HTMLDivElement;
        if (!fullJobEl) return;
        fullJobEl.hidden = action == "Hide";
    }   

    return (
        <div id="home">
            <Interactables handleSearchAndFilter={searchAndFilter} jobCount={pageInfo!.filteredRecordsCount} handleResetAll={onResetAll} 
                unfilteredItemsCount={pageInfo!.unfilteredRecordsCount} isFilterHidden={isFilterHidden} setIsFilterHidden={setIsFilterHidden}/>
            <JobList handleJobItemClick={onJobItemClick} list={pageInfo!.filteredRecords}/>
            <PageButtons hasPrevPage={pageInfo!.hasPrevPage} hasNextPage={pageInfo!.hasNextPage} handlePageFlip={onPageFlip} />
            { jobItem 
                ? <FullJobItem toggleMe={toggleFullJobItem} deleteItem={deleteItem} jobItem={jobItem}/>
                : <h2 className="loading">Click a job Item to view its details.</h2>}
        </div>
    );
}