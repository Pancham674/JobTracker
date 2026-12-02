import { postJobItem, getJobItem, editJobItem } from "../services/api";
import { type IJobItem, getTodaysDate } from "../Interfaces";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import type React from "react";
import "../css/NewJobItem.css";

export default function NewJobItem() {
    const [customLinks, setCustomLinks] = useState<ICustomLink[]>([createEmptyLink(1)]);
    const [applyDate, setApplyDate] = useState(getTodaysDate());
    const [travelTime, setTravelTime] = useState("00:00");
    const [jobItem, setJobItem] = useState<IJobItem>();
    const [status, setStatus] = useState(0);
    const [model, setModel] = useState(0);

    const jobId = Number(useParams().id);
    const navi = useNavigate();
    const goToHome = () => navi("/");

    useEffect(() => {
        async function loadJobItem() {
            if (jobId) {
                const grabbedItem: IJobItem = await getJobItem(jobId);
                setJobItem(grabbedItem);
                setModel(grabbedItem.model);
                setStatus(grabbedItem.status);
                setApplyDate(`${grabbedItem.applyDate}`);
                setTravelTime(`${grabbedItem.travelTime}`);
                setCustomLinks(Object.entries(grabbedItem.hyperlinks).map(
                    ([k, v], i) => 
                        ({ id: i,
                           title: k,
                           source: v})
                ));
            }
        }
        loadJobItem();
    }, [jobId])
    
    function submitJobItem(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newItem = Object.fromEntries(formData.entries()) as unknown as IJobItem;
        const createMore = jobItem ? false : e.currentTarget["create-more"].checked;
       
        newItem.applyDeadline = newItem.applyDeadline ? newItem.applyDeadline: `0001-01-01`; 

        //if any are empty then dont submit
        if (newItem.title.trim() && newItem.company.trim() && !isAnyCustomLinkEmpty(customLinks)) {
            try {
                newItem.status = Number(newItem.status);
                newItem.model = Number(newItem.model);
                newItem.travelTime = travelTime;
                newItem.hyperlinks = convertHyperlinksToRecord(customLinks);

                //if true then link titles were identical, even though it shouldnt be
                if (customLinks.length > Object.keys(newItem.hyperlinks).length) throw new Error("Please make sure that every link title is distinct from one another and try again.")

                if (jobItem) {
                    newItem.id = jobId;
                    editJobItem(newItem);
                }
                else postJobItem(newItem);

                if (createMore) {       //dont leave page
                    e.currentTarget.reset();
                    e.currentTarget["create-more"].checked = true;

                    setModel(0);
                    setStatus(0);
                    setTravelTime("00:00");
                    setApplyDate(getTodaysDate());
                    setCustomLinks([createEmptyLink(1)]);
                }
                else goToHome();
            }
            catch(e) {
                alert(e);
                console.warn(e);
            }
        }
        else {
            alert("Please make sure to not leave the required inputs (title, company name, every link) with whitespaces and try again.");
        }
    }

    return (
        <form id="new-job-item" onSubmit={submitJobItem}>
            <h2>{jobItem ? `Update item #${jobId}` : "Create new item"}</h2>
            <input type="number" name="id" id="id" 
                defaultValue={jobItem ? jobItem.id : 0} hidden />
            
            <fieldset> 
                <label htmlFor="title">*Title
                    <input type="text" name="title" id="title" 
                        required defaultValue={jobItem ? jobItem.title : ""}
                        placeholder="Cashier"/>
                </label>

                <label htmlFor="company">*Company
                    <input type="text" name="company" id="company" 
                        required defaultValue={jobItem ? jobItem.company : ""}
                        placeholder="McDonald's"/>
                </label>
            </fieldset> 
            
            <fieldset> 
                <label htmlFor="applyDate">*Date you applied
                    <input type="date" name="applyDate" id="applyDate" required  
                        value={applyDate} onChange={(e) => setApplyDate(e.currentTarget.value)} max={getTodaysDate()}/>
                </label>

                <label htmlFor="applyDeadline">Job listing deadline
                    <input type="date" name="applyDeadline" id="applyDeadline" 
                        defaultValue={jobItem ? 
                                        jobItem.applyDeadline.toString() !== "0001-01-01" ? 
                                            jobItem.applyDeadline.toString()
                                            : ""
                                        : ""} />
                </label>

                <label htmlFor="status">Current status
                    <select name="status" id="status" value={status} onChange={(e) => setStatus(Number(e.currentTarget.value))}>
                        <option value={0}>Waiting</option >
                        <option value={1}>Declined</option >
                        <option value={2}>Interviewed</option >
                        <option value={3}>Offer</option >
                    </select>
                </label>
            </fieldset> 

            <fieldset> 
                <label htmlFor="model">Working model
                    <select name="model" id="model" value={model} onChange={(e) => setModel(Number(e.currentTarget.value))}>
                        <option value={0}>On Site</option >
                        <option value={1}>Hybrid</option >
                        <option value={2}>Full Remote</option >
                    </select>
                </label>

                <label htmlFor="location">Work location
                    <input type="text" name="location" id="location" placeholder={"Saints str.66 Hollow 2763"}
                           defaultValue={jobItem ? jobItem.location : ""}/>
                </label>

                <label htmlFor="travel-time">Travel time
                    <input type="time" id="travel-time" name="travel-time"
                            onChange={(e) => setTravelTime(e.currentTarget.value)} value={travelTime} />
                </label>
            </fieldset>

            <fieldset id="hyperlinks"> 
                <legend>Hyperlinks (5 max.)</legend>
                <div className="btns">
                    <button disabled={customLinks.length >= 5} 
                            onClick={() => setCustomLinks([...customLinks, createEmptyLink(customLinks.length +1)])}
                            type="button">Add more links
                    </button>
                    <button disabled={customLinks.length <= 1} 
                            onClick={() => setCustomLinks(customLinks.slice(0, -1))} 
                            type="button">Remove last link
                    </button>
                </div>
                <div id="links-container">
                    { customLinks.map(cl => <CustomHyperlink key={cl.id} customLink={cl} setCustomLinks={setCustomLinks}/>) }
                </div>
            </fieldset>

            <fieldset>
                <legend>Notes</legend>
                <textarea name="notes" id="notes" rows={10} 
                    placeholder="Info about salary, requirements, benefits, etc...."
                    defaultValue={jobItem ? jobItem.notes : ""}/>
            </fieldset>

            { !jobItem && 
            <label id="create-more">Create more
                <input type="checkbox" name="create-more" />
            </label> }

            <div className="btns submit-cancel">
                <button type="button" onClick={goToHome}>Cancel</button>
                <button type="submit">{jobItem ? "Update" : "Create"}</button>
            </div>
        </form>
    );
}

function CustomHyperlink ({customLink, setCustomLinks}: {customLink: ICustomLink, setCustomLinks: React.Dispatch<React.SetStateAction<ICustomLink[]>>} ) {
    function handleCustomLinkChange(customLink: ICustomLink, newValue: string, propToChange: PropertyName) {
        if (propToChange === "Title") customLink.title = newValue;
        else if (propToChange === "Source") customLink.source = newValue;
        
        setCustomLinks(prev => prev.map(cl => cl.id === customLink.id ? customLink : cl));      //replace current customlink in state
    }
    
    return(
        <div className="custom-hyperlink">
            <label> Title:
                <input className="title" placeholder="LinkedIn, Glassdoor, etc." required  
                    value={customLink.title} onChange={(e) => handleCustomLinkChange(customLink, e.currentTarget.value, "Title")}/>
            </label>
            <label>Source:
                <input className="value" placeholder="https://www.linkedin.com/..." required
                    value={customLink.source} onChange={(e) => handleCustomLinkChange(customLink, e.currentTarget.value, "Source")}/>
            </label>
        </div>
    );

    type PropertyName = "Title" | "Source";
}

function createEmptyLink(id: number): ICustomLink { 
    return {
        id: id,
        title: "",
        source: ""
    }
};

/**Returns true if any title or source from a custom links array is empty*/
function isAnyCustomLinkEmpty(icl: ICustomLink[]) {
    return icl.some(cl => !(cl.title.trim() && cl.source.trim()));
}

function convertHyperlinksToRecord(icl: ICustomLink[]) {
    const result: Record<string, string> = {};
    icl.forEach(cl => result[cl.title] = cl.source);
    return result;
}

interface ICustomLink {
    id: number,         //even though titles are unique, we need a seperate id since the title can be identical before submitting
    title: string,      //are unique after submitting and used as keys at the server
    source: string
}