import { postJobItem, getJobItem, editJobItem } from "../services/api";
import { type IJobItem, getDateFormatString } from "../Interfaces";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import type React from "react";
import "../css/NewJobItem.css";

export default function NewJobItem() {
    const [customLinks, setCustomLinks] = useState<ICustomLink[]>([createEmptyLink(1)]);
    const [jobItem, setJobItem] = useState<IJobItem>(createEmptyJobItem());         //is either an existing or a new one 
    const jobId = Number(useParams().id);
    
    const navi = useNavigate();
    const goToHome = () => navi("/");

    useEffect(() => {
        async function loadJobItem() {
            if (jobId) {
                const grabbedItem: IJobItem = await getJobItem(jobId);
                setJobItem(grabbedItem);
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
    
    console.log("Rendered. JobItem Obj:", jobItem)

    function submitJobItem(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        //if any are empty then dont submit
        if (jobItem.title!.trim() && jobItem.company!.trim() && !isAnyCustomLinkEmpty(customLinks)) {
            const newItem = {...jobItem, hyperlinks: convertHyperlinksToRecord(customLinks)} as IJobItem
       
            //if true then link titles were identical, even though it shouldnt be
            if (customLinks.length > Object.keys(newItem.hyperlinks).length) {
                alert("Please make sure that every link title is distinct from one another and try again.");
                return;
            }

            try {
                if (jobId) {
                    editJobItem(newItem);
                }
                else postJobItem(newItem);
            }
            catch(e) {
                alert(e);
                console.warn(e);
            }

            //cant create more when updating and is either true or false when creating a new item
            if (jobId ? false : e.currentTarget["create-more"].checked) {       //dont leave page
                e.currentTarget.reset();
                e.currentTarget["create-more"].checked = true;

                //reset values
                setJobItem(createEmptyJobItem());
                setCustomLinks([createEmptyLink(1)]);
            }
            else goToHome();
        }
        else {
            alert("Please make sure to not leave the title, company name, or every link empty and try again.");
        }
    }

    return (
        <form id="new-job-item" onSubmit={submitJobItem}>
            <h2>{jobId ? `Update item #${jobId}` : "Create new item"}</h2>
            <input type="number" name="id" id="id" 
                defaultValue={jobId ? jobItem.id : 0} hidden />
            
            <fieldset> 
                <label htmlFor="title">*Title
                    <input type="text" name="title" id="title" required
                        value={jobItem.title} onChange={(e) => setJobItem({...jobItem, title: e.currentTarget.value})}
                        placeholder="Cashier"/>
                </label>

                <label htmlFor="company">*Company
                    <input type="text" name="company" id="company" required 
                    value={jobItem.company} onChange={(e) => setJobItem({...jobItem, company: e.currentTarget.value})}
                        placeholder="McDonald's"/>
                </label>
            </fieldset> 
            
            <fieldset> 
                <label htmlFor="applyDate">*Date you applied
                    <input type="date" name="applyDate" id="applyDate" required  
                        value={jobItem.applyDate as string} onChange={(e) => setJobItem({...jobItem, applyDate: e.currentTarget.value})} max={getDateFormatString()}/>
                </label>

                <label htmlFor="applyDeadline">Job listing deadline
                    <input type="date" name="applyDeadline" id="applyDeadline" 
                        value={jobItem.applyDeadline !== "0001-01-01" ? jobItem.applyDeadline as string: ""} onChange={(e) => setJobItem({...jobItem, applyDeadline: e.currentTarget.value})} />
                </label>

                <label htmlFor="status">Current status
                    <select name="status" id="status" value={jobItem.status} onChange={(e) => setJobItem({...jobItem, status: Number(e.currentTarget.value)})}>
                        <option value={0}>Waiting</option >
                        <option value={1}>Declined</option >
                        <option value={2}>Interviewed</option >
                        <option value={3}>Offer</option >
                    </select>
                </label>
            </fieldset> 

            <fieldset> 
                <label htmlFor="model">Working model
                    <select name="model" id="model" value={jobItem.model} onChange={(e) => setJobItem({...jobItem, model: Number(e.currentTarget.value)})}>
                        <option value={0}>On Site</option >
                        <option value={1}>Hybrid</option >
                        <option value={2}>Full Remote</option >
                    </select>
                </label>

                <label htmlFor="location">Work location
                    <input type="text" name="location" id="location" placeholder={"Saints str.66 Hollow 2763"}
                           value={jobItem.location} onChange={(e) => setJobItem({...jobItem, location: e.currentTarget.value})}/>
                </label>

                <label htmlFor="travel-time">Travel time
                    <input type="time" id="travel-time" name="travel-time"
                            value={jobItem.travelTime} onChange={(e) => setJobItem({...jobItem, travelTime: e.currentTarget.value})} />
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
                    value={jobItem.notes} onChange={(e) => setJobItem({...jobItem, notes: e.currentTarget.value})} />
            </fieldset>

            { !jobId && 
            <label id="create-more">Create more
                <input type="checkbox" name="create-more" />
            </label> }

            <div className="btns submit-cancel">
                <button type="button" onClick={goToHome}>Cancel</button>
                <button type="submit">{jobId ? "Update" : "Create"}</button>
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

function createEmptyJobItem() {
    return {
        applyDate: getDateFormatString(),
        applyDeadline: "0001-01-01",
        travelTime: "00:00",
        hyperlinks: {},
        location: "",
        company: "",
        status: 0,
        notes: "",
        title: "",
        model: 0,
        id: 0
    } as IJobItem;
}

interface ICustomLink {
    id: number,         //even though titles are unique, we need a seperate id since the title can be identical before submitting
    title: string,      //are unique after submitting and used as keys at the server
    source: string
}