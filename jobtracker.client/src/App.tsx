import type { IPageInfo, Filters } from "./Interfaces.ts";
import { useState, useRef, useEffect } from "react";
import NewJobItem from "./components/NewJobItem.tsx";
import { getAllJobItems } from "./services/api.ts";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home.tsx";

export default function App() {
    const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [pageInfo, setPageInfo] = useState<IPageInfo>();
    
    //use object to save the filters and reuse them for page flipping, deleting, etc.
    const pageFilters = useRef<Filters>({
        startDate: undefined,
	    status:  undefined,
	    pageSize: undefined,
        lastId: undefined,
	    endDate: undefined,
	    query:  undefined
    });

    async function loadPageInfo(pageFilters: Filters) {
        try {
            const data = await getAllJobItems(pageFilters);
            setIsPageLoading(false);
            setPageInfo(data);
            console.log("Page Info gathered");
        }
        catch (e) {
            console.warn(e);
        }
    }

    useEffect(() => {
        async function onFirstRender() {
            await sleep(1000);  //wait for server to start before fetching
            loadPageInfo(pageFilters.current);
        }
        onFirstRender();
    }, []);

    return ( 
        <Routes>
            <Route path="/" element={!isPageLoading 
                ? <Home pageFilters={pageFilters} pageInfo={pageInfo!} loadPageInfo={loadPageInfo} />
                : <h2 className="loading">Reload this page once the server has started!</h2> }/>
            <Route path="/new" element={<NewJobItem />}/>
            <Route path="/edit/:id" element={<NewJobItem />}/>
        </Routes>
    );
}