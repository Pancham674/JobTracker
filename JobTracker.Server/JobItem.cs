using Swashbuckle.AspNetCore.Annotations;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace JobTracker.Server
{
	public class JobItem
	{
		public int Id { get; set; }
		public required string Title { get; set; }
		public required string Company { get; set; }
		public required Status Status { get; set; }
		[MaxLength(500)] public string? Notes { get; set; }
		public required WorkingModels Model { get; set; }
		public string? Location { get; set; }												//May be undefined if it's full remote.
		public TimeSpan? TravelTime { get; set; }									//How long it'll take to arrive at the location.
		public required DateOnly ApplyDate { get; set; } 
		public DateOnly? ApplyDeadline { get; set; }										//How long till the job gets taken down. 
		[NotMapped] public required Dictionary<string, string> Hyperlinks { get; set; }		//Contains various links for this posting; title: key, source: value
		[SwaggerIgnore, JsonIgnore] public string? HyperlinksJSON { get; set; }				//as a JSON string and not Dictionary<LinkType, string> cuz DBs cant store dictionaries </3
	}

	[NotMapped]
    public class JobItemDTO
    {
        public int Id { get; set; }
        public required string Title { get; set; }
        public required string Company { get; set; }
        public Status Status { get; set; }
        public required DateOnly ApplyDate { get; set; }
    }
}